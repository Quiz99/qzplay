package com.example.qzplay.r1link;

import android.util.Log;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Điều khiển từ xa: R1 Hub gửi vào r1/&lt;id&gt;/rx, loa trả ra r1/&lt;id&gt;/tx. Thông điệp:
 *   {"s":phiên,"o":"open","p":8082|8080}  mở WebSocket tới AI BOX trên chính loa (127.0.0.1)
 *   {"s":…,"o":"msg","d":"…"}              gửi tiếp — CHỈ các lệnh trong danh sách cho phép (không có shell)
 *   {"s":…,"o":"close"} / {"s":…,"o":"keep"}
 *   {"s":…,"o":"http","q":{"a":…,"v":…,"t":…}}  gọi yt.sh trên loa (YouTube qua TriTue), chỉ các a cho phép
 * Trả về: {"s":…,"o":"msg","d":…} / {"s":…,"o":"close","why":…} / {"s":…,"o":"http","st":…,"d":…}
 */
final class Relay {
    interface Out { void send(JSONObject m); }

    private static final String TAG = "R1Link";
    private static final int MAX_SESSIONS = 8;
    private static final long IDLE_MS = 120000;
    private static final Set<String> MUSIC = new HashSet<>(Arrays.asList(
            "search_songs", "search_zing", "play_song", "play_zing", "pause", "resume", "seek", "stop",
            "next", "previous", "toggle_repeat", "add", "clear", "chat_send_text", "chat_wake_up"));
    private static final Set<String> SPEAKER = new HashSet<>(Arrays.asList(
            "get_info", "set_vol", "get_eq_config", "set_eq_enable", "set_eq_bandlevel",
            "set_bass_enable", "set_bass_strength", "set_loudness_enable", "set_loudness_gain"));
    private static final Set<String> YT = new HashSet<>(Arrays.asList("state", "play", "pause", "resume", "stop", "seek"));
    private static final Pattern SID = Pattern.compile("[A-Za-z0-9_-]{8,40}");

    private final Out out;
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    private final Player player;

    Relay(Out out, Player player) { this.out = out; this.player = player; }

    private final class Session {
        final String sid;
        final int port;
        volatile Ws ws;
        volatile long last = System.currentTimeMillis();
        Session(String sid, int port) { this.sid = sid; this.port = port; }
    }

    /** Lệnh từ máy chủ (gọi từ luồng đọc MQTT: việc chậm chạy trên luồng riêng). */
    void onRx(String payload) {
        final JSONObject m;
        try { m = new JSONObject(payload); } catch (Exception e) { return; }
        final String sid = m.optString("s");
        if (!SID.matcher(sid).matches()) return;
        String op = m.optString("o");
        switch (op) {
            case "open": open(sid, m.optInt("p")); break;
            case "msg": forward(sid, m.optString("d")); break;
            case "keep": { Session s = sessions.get(sid); if (s != null) s.last = System.currentTimeMillis(); break; }
            case "close": close(sid, null); break;
            case "yt": player.onAnswer(m); break;
            case "http": new Thread(() -> http(sid, m.optJSONObject("q")), "r1link-http").start(); break;
            default: break;
        }
    }

    private void open(final String sid, final int port) {
        if (port != 8080 && port != 8082) { reply(sid, "close", "port"); return; }
        if (sessions.containsKey(sid)) return;
        if (sessions.size() >= MAX_SESSIONS) { reply(sid, "close", "busy"); return; }
        final Session s = new Session(sid, port);
        sessions.put(sid, s);
        new Thread(() -> {
            try {
                s.ws = new Ws("ws://127.0.0.1:" + port + "/", null, 5000, 1 << 20);
                reply(sid, "open", null);
                while (sessions.get(sid) == s) {
                    String text = s.ws.readText();
                    s.last = System.currentTimeMillis();
                    JSONObject r = new JSONObject().put("s", sid).put("o", "msg").put("d", text);
                    out.send(r);
                }
            } catch (Exception e) {
                if (sessions.get(sid) == s) close(sid, "speaker");
            }
        }, "r1link-ws-" + port).start();
    }

    private void forward(String sid, String text) {
        Session s = sessions.get(sid);
        if (s == null) { reply(sid, "close", "gone"); return; }
        s.last = System.currentTimeMillis();
        if (!allowed(s.port, text)) { Log.w(TAG, "blocked on " + s.port); return; }
        Ws ws = s.ws;
        if (ws == null) return; // chưa mở xong: trang tự gửi lại
        try { ws.sendText(text); } catch (Exception e) { close(sid, "speaker"); }
    }

    static boolean allowed(int port, String text) {
        try {
            JSONObject m = new JSONObject(text);
            if (port == 8082) return !m.has("type") && MUSIC.contains(m.optString("action"));
            if (port == 8080) {
                String type = m.optString("type");
                if (SPEAKER.contains(type)) return true;
                // the volume pair the AI BOX page sends: send_message what=4 arg1=5
                if ("send_message".equals(type)) return m.optInt("what") == 4 && m.optInt("arg1") == 5;
                // fine volume: only the two DAC volumes, only in their range (211..251), plus re-reading them
                if ("sends".equals(type)) {
                    org.json.JSONArray list = m.optJSONArray("list");
                    if (list == null || list.length() == 0 || list.length() > 4) return false;
                    for (int i = 0; i < list.length(); i++) {
                        JSONObject x = list.optJSONObject(i);
                        if (x == null) return false;
                        String t = x.optString("type");
                        if ("get_eq_config".equals(t)) continue;
                        String name = x.optString("controlName");
                        int v;
                        try { v = Integer.parseInt(x.optString("value")); } catch (NumberFormatException e) { return false; }
                        if (!"setMixerValue".equals(t) || !(name.equals("DAC Digital Volume L") || name.equals("DAC Digital Volume R"))
                                || v < 211 || v > 251 || x.length() != 3) return false;
                    }
                    return true;
                }
                return false;
            }
        } catch (Exception ignored) { }
        return false;
    }

    private void http(String sid, JSONObject q) {
        JSONObject r = new JSONObject();
        try {
            r.put("s", sid).put("o", "http");
            String a = q == null ? "" : q.optString("a");
            if (!YT.contains(a)) { r.put("st", 403).put("d", "{\"success\":false,\"message\":\"Lệnh không được phép\"}"); out.send(r); return; }
            StringBuilder url = new StringBuilder("http://127.0.0.1:8090/yt.sh?a=").append(a);
            String v = q.optString("v"), t = q.optString("t");
            if (v.matches("[A-Za-z0-9_-]{11}")) url.append("&v=").append(URLEncoder.encode(v, "UTF-8"));
            if (t.matches("[0-9]{1,6}")) url.append("&t=").append(t);
            HttpURLConnection c = (HttpURLConnection) new URL(url.toString()).openConnection();
            c.setConnectTimeout(5000);
            c.setReadTimeout(30000);
            int st = c.getResponseCode();
            InputStream in = st >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            if (in != null) {
                byte[] buf = new byte[4096];
                int n;
                while ((n = in.read(buf)) > 0 && b.size() < 65536) b.write(buf, 0, n);
                in.close();
            }
            r.put("st", st).put("d", b.toString("UTF-8"));
        } catch (Exception e) {
            try { r.put("st", 502).put("d", "{\"success\":false,\"message\":\"Loa không chạy trang nhạc (8090)\"}"); } catch (Exception ignored) { }
        }
        out.send(r);
    }

    private void reply(String sid, String op, String why) {
        try {
            JSONObject r = new JSONObject().put("s", sid).put("o", op);
            if (why != null) r.put("why", why);
            out.send(r);
        } catch (Exception ignored) { }
    }

    void close(String sid, String why) {
        Session s = sessions.remove(sid);
        if (s != null && s.ws != null) s.ws.close();
        reply(sid, "close", why);
    }

    /** Gọi định kỳ: đóng phiên lâu không có tin (máy chủ đã quên). */
    void sweep() {
        long now = System.currentTimeMillis();
        for (Iterator<Map.Entry<String, Session>> it = sessions.entrySet().iterator(); it.hasNext(); ) {
            Map.Entry<String, Session> e = it.next();
            if (now - e.getValue().last > IDLE_MS) close(e.getKey(), "idle");
        }
    }

    void closeAll() {
        for (String sid : sessions.keySet()) {
            Session s = sessions.remove(sid);
            if (s != null && s.ws != null) s.ws.close();
        }
    }
}
