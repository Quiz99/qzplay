package com.example.qzplay.r1link;

import android.content.Context;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.Socket;
import java.net.URL;
import java.security.MessageDigest;

/**
 * OTA trên loa: tải gói cài từ máy chủ qua HTTPS (busybox của loa không có HTTPS), kiểm SHA-256 từng file,
 * rồi nhờ shell của AI BOX ngay trên loa (ws://127.0.0.1:8080, quyền system) chạy install.sh của gói.
 * Còn lo bật lại trang Play Music (:8090) sau khi loa khởi động lại.
 */
final class Ota {
    static final String TAG = "R1Link";
    static final String BASE = "https://YOUR_DOMAIN/setup/";

    /** Lệnh shell qua AI BOX trên chính loa; trả "code data". */
    static String aiboxShell(String cmd, int timeoutMs) throws Exception {
        Ws ws = new Ws("ws://127.0.0.1:8080/", null, 5000, 1 << 20);
        try {
            ws.sock.setSoTimeout(timeoutMs);
            String tag = "r1link" + System.nanoTime();
            ws.sendText(new JSONObject().put("type", "shell").put("type_id", tag).put("shell", cmd).toString());
            long end = System.currentTimeMillis() + timeoutMs;
            while (System.currentTimeMillis() < end) {
                JSONObject d = new JSONObject(ws.readText());
                if ("shell".equals(d.optString("type")) && tag.equals(d.optString("type_id"))) {
                    String t = d.optString("data"); // "<lệnh>,exitCode: N\r\n<kết quả>"
                    int i = t.indexOf(",exitCode: ");
                    return i >= 0 ? t.substring(i + 11).trim() : t;
                }
            }
            throw new Exception("AI BOX không trả lời");
        } finally {
            ws.close();
        }
    }

    static boolean portOpen(int port) {
        try (Socket s = new Socket()) {
            s.connect(new java.net.InetSocketAddress("127.0.0.1", port), 1500);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Trang Play Music tắt sau khi loa khởi động lại: bật lại nếu đã cài. */
    static void ensurePage() {
        if (portOpen(8090)) return;
        try {
            String r = aiboxShell("[ -f /sdcard/playmusic/www/index.html ] && /system/bin/busybox httpd -p 8090 -h /sdcard/playmusic/www -c /sdcard/playmusic/httpd.conf && echo started", 15000);
            Log.i(TAG, "page: " + r);
        } catch (Exception e) {
            Log.w(TAG, "page: " + e);
        }
    }

    static byte[] get(String url, int max) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(60000);
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new Exception(url + ": " + c.getResponseCode());
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream in = c.getInputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                b.write(buf, 0, n);
                if (b.size() > max) throw new Exception("file too big");
            }
        }
        return b.toByteArray();
    }

    static String sha256(byte[] d) throws Exception {
        StringBuilder sb = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(d)) sb.append(String.format("%02x", x));
        return sb.toString();
    }

    /** Phiên bản gói trên máy chủ (0 khi không đọc được). */
    static int remoteVersion() {
        try { return new JSONObject(new String(get(BASE + "manifest.json", 65536), "UTF-8")).optInt("version"); }
        catch (Exception e) { return 0; }
    }

    /**
     * Tải gói (manifest.json: {"version":n,"files":[{"name","sha256"}]}), kiểm SHA-256, chạy install.sh.
     * Trả nhật ký ngắn.
     */
    static String update(Context ctx) throws Exception {
        JSONObject m = new JSONObject(new String(get(BASE + "manifest.json", 65536), "UTF-8"));
        // thẻ nhớ: AI BOX (system) đọc được; thư mục riêng của app thì SELinux chặn
        File dir = new File("/sdcard/r1setup");
        dir.mkdirs();
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) f.delete();
        JSONArray files = m.getJSONArray("files");
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.getJSONObject(i);
            String name = f.getString("name");
            if (!name.matches("[A-Za-z0-9._-]{1,64}")) throw new Exception("bad name " + name);
            byte[] d = get(BASE + name, 32 << 20);
            if (!sha256(d).equals(f.getString("sha256"))) throw new Exception("SHA-256 sai: " + name);
            File out = new File(dir, name);
            try (FileOutputStream o = new FileOutputStream(out)) { o.write(d); }
        }
        String r = aiboxShell("R1REMOTE=1 sh " + dir.getAbsolutePath() + "/install.sh " + dir.getAbsolutePath() + " 2>&1 | /system/bin/busybox tail -c 800", 300000);
        ctx.getSharedPreferences("r1link", Context.MODE_PRIVATE).edit().putInt("bundle", m.optInt("version")).apply();
        return r;
    }
}
