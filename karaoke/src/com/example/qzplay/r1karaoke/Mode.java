package com.example.qzplay.r1karaoke;

import org.json.JSONObject;

/** Bật/tắt chế độ hát trên loa qua cổng lệnh của AI BOX (ws 8080). Khởi động lại loa cũng tự về như cũ. */
final class Mode {
    static final String ON = "if [ \"$(getprop audio_hal.period_size)\" = 256 ]; then echo san-sang; else setprop audio_hal.period_size 256; (sleep 1; setprop ctl.restart media) </dev/null >/dev/null 2>&1 & echo khoi-dong-lai; fi";
    static final String START = "am startservice -n com.example.qzplay.r1karaoke/.SpeakerService";
    // Tắt: chỉ dừng phần nhận giọng. KHÔNG khởi động lại âm thanh để trả về gốc (18/12/2026 lần đó làm loa mất cổng 8080 tới khi rút điện);
    // chế độ hát tự hết ở lần khởi động lại loa sau.
    static final String OFF = "am force-stop com.example.qzplay.r1karaoke; echo xong";
    // trang nhạc 8090 tắt theo khi âm thanh khởi động lại: bật lại
    static final String PAGE = "/system/bin/busybox pidof httpd >/dev/null || /system/bin/busybox httpd -p 8090 -h /sdcard/playmusic/www -c /sdcard/playmusic/httpd.conf; echo xong";

    static void set(String ip, boolean on) throws Exception {
        String r0 = run(ip, on ? ON : OFF);
        if (!on) return;
        // âm thanh khởi động lại: cổng lệnh còn mở ~40 giây rồi mới tắt và tự bật lại, chờ qua lúc đó
        if (r0.contains("khoi-dong-lai")) Thread.sleep(55000);
        Exception last = null;
        for (int i = 0; i < 20; i++) {   // cổng lệnh mất ~40 giây mới lên lại
            try {
                String r = run(ip, START);
                if (r.contains("Not found")) throw new IllegalStateException("Loa chưa cài phần nhận giọng");
                try { run(ip, PAGE); } catch (Exception ignored) { }
                return;
            } catch (IllegalStateException e) {
                throw e;
            } catch (Exception e) {
                last = e;
                Thread.sleep(2000);
            }
        }
        throw last;
    }

    /** Trước khi hát/đo: đánh thức phần nhận giọng trên loa (tự tắt sau 10 phút không dùng). Trả false nếu loa chưa ở chế độ trễ thấp. */
    static boolean wake(String ip) {
        try { return run(ip, START + " >/dev/null 2>&1; getprop audio_hal.period_size").contains("256"); }
        catch (Exception e) { return true; }   // không vào được cổng lệnh: cứ gửi, loa vẫn có thể đang nghe
    }

    private static String run(String ip, String cmd) throws Exception {
        Ws ws = new Ws("ws://" + ip + ":8080/", null, 4000, 1 << 20);
        try {
            ws.sendText(new JSONObject().put("type", "shell").put("type_id", "kara").put("shell", cmd).toString());
            long end = System.currentTimeMillis() + 10000;
            while (System.currentTimeMillis() < end) {
                ws.sock.setSoTimeout(10000);
                JSONObject d;
                try { d = new JSONObject(ws.readText()); } catch (org.json.JSONException e) { continue; }
                if ("shell".equals(d.optString("type")) && "kara".equals(d.optString("type_id"))) return d.optString("data");
            }
            throw new Exception("Loa không trả lời");
        } finally {
            ws.close();
        }
    }
}
