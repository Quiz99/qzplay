package com.example.qzplay.r1playmusic;

import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * Installs R1 Link and the Play Media page on a speaker that only has AI BOX, in any network: the phone (same Wi-Fi as
 * the speaker) downloads the bundle from R1 Hub over HTTPS, checks SHA-256, copies it through the AI BOX shell
 * (ws://speaker:8080) and runs install.sh. The speaker itself cannot download over HTTPS.
 */
final class Installer {
    interface Progress { void step(String text); }

    static final String HUB = "https://YOUR_DOMAIN";
    static final String DIR = "/sdcard/r1setup", BB = "/system/bin/busybox";
    static final int CHUNK = 12000;

    /** One AI BOX connection; commands run one after another. */
    static final class Shell implements AutoCloseable {
        final Ws ws;
        int n;

        Shell(String ip) throws Exception { ws = new Ws("ws://" + ip + ":8080/", null, 4000, 1 << 20); }

        String run(String cmd, int timeoutMs) throws Exception {
            String tag = "pmi" + (++n);
            ws.sendText(new JSONObject().put("type", "shell").put("type_id", tag).put("shell", cmd).toString());
            long end = System.currentTimeMillis() + timeoutMs;
            while (true) {
                long left = end - System.currentTimeMillis();
                if (left <= 0) throw new Exception("Loa không trả lời");
                ws.sock.setSoTimeout((int) left);
                JSONObject d;
                try { d = new JSONObject(ws.readText()); } catch (org.json.JSONException e) { continue; }
                if (!"shell".equals(d.optString("type")) || !tag.equals(d.optString("type_id"))) continue;
                String t = d.optString("data"); // "<command>,exitCode: N\r\n<output>"
                int i = t.lastIndexOf(",exitCode: ");
                if (i < 0) throw new Exception("Loa trả lời lạ");
                String rest = t.substring(i + 11);
                int nl = rest.indexOf('\n');
                String code = (nl < 0 ? rest : rest.substring(0, nl)).trim();
                String out = nl < 0 ? "" : rest.substring(nl + 1).trim();
                if (!"0".equals(code)) throw new Exception("Loa báo lỗi " + code + (out.isEmpty() ? "" : ": " + out.substring(0, Math.min(120, out.length()))));
                return out;
            }
        }

        @Override public void close() { ws.close(); }
    }

    /** Speakers with AI BOX in this Wi-Fi: [{ip, mac, installed}]. */
    static JSONArray find() throws Exception {
        List<String> hosts = new ArrayList<>();
        for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if (!ni.isUp() || ni.isLoopback() || ni.isPointToPoint()) continue;
            for (InetAddress a : Collections.list(ni.getInetAddresses())) {
                if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                String ip = a.getHostAddress(), net = ip.substring(0, ip.lastIndexOf('.') + 1);
                for (int i = 1; i < 255; i++) if (!ip.equals(net + i) && !hosts.contains(net + i)) hosts.add(net + i);
            }
        }
        final List<JSONObject> found = Collections.synchronizedList(new ArrayList<>());
        ExecutorService pool = Executors.newFixedThreadPool(48);
        for (final String ip : hosts) pool.execute(() -> {
            try (Socket s = new Socket()) { s.connect(new InetSocketAddress(ip, 8080), 900); } catch (Exception e) { return; }
            try (Shell sh = new Shell(ip)) {
                String r = sh.run("pm path info.dourok.voicebot; cat /sys/class/net/wlan0/address; pm path com.example.qzplay.r1link; true", 8000);
                if (!r.contains("package:")) return;
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?i)([0-9a-f]{2}:){5}[0-9a-f]{2}").matcher(r);
                if (m.find()) found.add(new JSONObject().put("ip", ip).put("mac", m.group().toUpperCase()).put("installed", r.contains("r1link")));
            } catch (Exception e) { /* something else on port 8080 */ }
        });
        pool.shutdown();
        pool.awaitTermination(40, TimeUnit.SECONDS);
        JSONArray out = new JSONArray();
        synchronized (found) { for (JSONObject o : found) out.put(o); }
        return out;
    }

    static byte[] get(String url, int max) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new Exception("Không tải được gói cài (" + c.getResponseCode() + ")");
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream in = c.getInputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) { b.write(buf, 0, n); if (b.size() > max) throw new Exception("Gói cài quá lớn"); }
        }
        return b.toByteArray();
    }

    static String sha256(byte[] d) throws Exception {
        StringBuilder sb = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(d)) sb.append(String.format("%02x", x));
        return sb.toString();
    }

    /** Everything up to a running R1 Link; returns the speaker's id. */
    static String install(String ip, String key, Progress p) throws Exception {
        p.step("Đang tải gói cài…");
        JSONArray list = new JSONObject(new String(get(HUB + "/setup/manifest.json", 65536), "UTF-8")).getJSONArray("files");
        Map<String, byte[]> files = new LinkedHashMap<>();
        for (int i = 0; i < list.length(); i++) {
            JSONObject f = list.getJSONObject(i);
            String name = f.getString("name");
            if (!name.matches("[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}")) throw new Exception("Gói cài không hợp lệ");
            byte[] d = get(HUB + "/setup/" + name, 16 << 20);
            if (!sha256(d).equals(f.getString("sha256"))) throw new Exception("Gói cài bị hỏng, thử lại");
            files.put(name, d);
        }
        try (Shell sh = new Shell(ip)) {
            String mac = sh.run("cat /sys/class/net/wlan0/address", 8000).trim();
            sh.run(BB + " mkdir -p " + DIR + " && " + BB + " rm -f " + DIR + "/*", 10000);
            int total = 0, sent = 0;
            for (byte[] d : files.values()) total += d.length;
            for (Map.Entry<String, byte[]> e : files.entrySet()) {
                String path = DIR + "/" + e.getKey(), b64 = Base64.encodeToString(e.getValue(), Base64.NO_WRAP);
                for (int i = 0; i < b64.length(); i += CHUNK) {
                    String part = b64.substring(i, Math.min(b64.length(), i + CHUNK));
                    sh.run("echo '" + part + "' >> " + path + ".b64", 20000);
                    sent += part.length() * 3 / 4;
                    p.step("Đang chép sang loa… " + Math.min(99, sent * 100 / Math.max(1, total)) + "%");
                }
                sh.run(BB + " base64 -d " + path + ".b64 > " + path + " && " + BB + " rm " + path + ".b64", 20000);
                if (!sh.run(BB + " sha256sum " + path, 20000).startsWith(sha256(e.getValue()))) throw new Exception("Chép sang loa bị lỗi, thử lại");
            }
            // the install key is tied to this speaker here: only after everything is on it.
            // AI BOX's shell breaks on quotes after "=" ("x: not found"), so the password goes without (letters, digits, _)
            p.step("Đang cấp tài khoản cho loa…");
            JSONObject acc = new JSONObject(MainActivity.httpText(HUB + "/api/provision-remote",
                    new JSONObject().put("mac", mac).put("key", key).toString(), null, 40000));
            String pass = acc.optString("pass");
            if (!pass.matches("[A-Za-z0-9_]*")) throw new Exception("Tài khoản không hợp lệ");
            p.step("Đang cài lên loa…");
            String log = sh.run("R1REMOTE=1 R1PASS=" + pass + " sh " + DIR + "/install.sh " + DIR + " 2>&1", 180000);
            if (!log.contains("r1setup: xong")) throw new Exception("Cài chưa xong: " + log.substring(Math.max(0, log.length() - 160)));
            return acc.getString("id");
        }
    }
}
