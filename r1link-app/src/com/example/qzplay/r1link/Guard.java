package com.example.qzplay.r1link;

import android.util.Log;

import org.json.JSONObject;

import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Trợ lý AI BOX tự nói chuyện một mình: bộ nhận giọng của máy chủ xiaozhi nghe tiếng ồn ra những câu quen thuộc
 * ("hãy subscribe cho kênh…", "cảm ơn các bạn đã theo dõi…"), trợ lý trả lời rồi lại nghe, phiên không bao giờ hết.
 * Nghe AI BOX trên chính loa (:8082); gặp câu như vậy thì kết thúc phiên (chat_wake_up khi đang nghe = "End Session").
 * Tiếng người/TV trong phòng cũng giữ phiên mãi: sau MAX_TURNS lượt thì kết thúc, muốn nói tiếp thì gọi lại.
 */
final class Guard {
    private static final String TAG = "R1Link";
    private static final int MAX_TURNS = 6;
    static final Pattern PHANTOM = Pattern.compile(
            "subscribe|đăng k[ýí] (cho )?kênh|ủng hộ kênh|la la school|ghiền mì gõ|cảm ơn (các bạn|quý vị)[^.]{0,20}(theo dõi|đã xem|lắng nghe|đón xem)"
            + "|hẹn gặp lại (các bạn|quý vị)|video hấp dẫn|bấm (like|chuông)|like và (share|chia sẻ)");

    static boolean phantom(String content) {
        return content.startsWith("\uD83C\uDFA4") && PHANTOM.matcher(content.toLowerCase(new Locale("vi"))).find(); // 🎤 = heard, not typed
    }

    static void start() {
        Thread t = new Thread(() -> {
            while (true) {
                try { watch(); } catch (Exception e) { /* AI BOX not up yet, or restarted */ }
                try { Thread.sleep(15000); } catch (InterruptedException ignored) { }
            }
        }, "r1link-guard");
        t.setDaemon(true);
        t.start();
    }

    private static void watch() throws Exception {
        Ws ws = new Ws("ws://127.0.0.1:8082/", null, 5000, 1 << 20);
        try {
            ws.sock.setSoTimeout(60000); // AI BOX sends its playback state every second
            long history = System.currentTimeMillis() + 3000, sent = 0; // the last messages are repeated on connecting
            boolean end = false;
            int turns = 0;
            long idleAt = 0;
            String state = "";
            while (true) {
                JSONObject d;
                try { d = new JSONObject(ws.readText()); } catch (org.json.JSONException e) { continue; }
                long now = System.currentTimeMillis();
                String type = d.optString("type");
                // interrupting the assistant goes idle and at once into a new session: only a lasting idle is the end
                if ("idle".equals(state) && now - idleAt > 2500) { end = false; turns = 0; }
                if ("chat_state".equals(type)) {
                    state = d.optString("state");
                    if ("idle".equals(state)) idleAt = now;
                } else if ("chat_message".equals(type) && now > history && "user".equals(d.optString("message_type"))) {
                    String c = d.optString("content");
                    if (c.startsWith("\uD83C\uDFA4")) turns++;
                    if (phantom(c)) { Log.i(TAG, "guard: phantom speech, ending the session"); end = true; }
                }
                if (turns >= MAX_TURNS && "listening".equals(state) && !end) { Log.i(TAG, "guard: long session, ending it"); end = true; }
                // speaking: the first one interrupts, the next one (listening again) ends the session
                if (end && now - sent > 800 && ("listening".equals(state) || "speaking".equals(state))) {
                    sent = now;
                    ws.sendText("{\"action\":\"chat_wake_up\"}");
                }
            }
        } finally { ws.close(); }
    }
}
