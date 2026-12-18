package com.example.qzplay.r1link;

import android.content.Context;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.PowerManager;
import android.util.Log;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.Charset;
import java.util.UUID;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * YouTube trên chính loa, ở mạng nào cũng được: xin địa chỉ luồng tiếng từ R1 Hub qua kênh MQTT của loa
 * (tx {"s","o":"yt","v"} -> rx {"s","o":"yt","url","dur"} hoặc {"err"}), rồi phát bằng MediaPlayer.
 *
 * yt.sh gọi vào http://127.0.0.1:8096/?a=state|play|pause|resume|stop|seek (chỉ nghe trên loopback).
 * a=key&t=-6..6: đổi tông nhạc (nửa cung). Máy chủ chuyển tông ngay khi phát (?k=..&t=giây), mỗi bài mới về tông gốc.
 * Khi trợ lý AI BOX nghe/nói thì nhỏ tiếng; khi AI BOX tự phát nhạc thì dừng.
 */
final class Player {
    static final int PORT = 8096;
    private static final String TAG = "R1Link", PREFIX = "https://YOUR_DOMAIN/stream/", LAN_PREFIX = "http://YOUR_SERVER_IP:8102/stream/";
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final Pattern ARG = Pattern.compile("[?&]([avt])=([A-Za-z0-9_-]{1,20})(?=[& ]|$)");

    private final Context ctx;
    private final Relay.Out out;
    private final BlockingQueue<JSONObject> answers = new ArrayBlockingQueue<>(4);
    private volatile String asking = "";

    private MediaPlayer mp;      // guarded by this
    private String state = "NO_MEDIA_PRESENT";
    private boolean prepared, failed;
    private int duration, seekTo = -1, turn;
    private String baseUrl;      // địa chỉ luồng gốc của bài đang phát
    private int key, offset;     // tông hiện tại; luồng đổi tông bắt đầu từ giây "offset"
    private volatile Ws watch;

    // one music at a time on the speaker: taking the audio focus pauses a DLNA/AirPlay cast, and a new cast pauses this
    private boolean focusPaused;
    private final AudioManager.OnAudioFocusChangeListener focus = change -> {
        synchronized (Player.this) {
            if (mp == null || !prepared) return;
            try {
                if (change == AudioManager.AUDIOFOCUS_GAIN) {
                    if (focusPaused) { focusPaused = false; mp.start(); state = "PLAYING"; }
                } else if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                    if (!mp.isPlaying()) return;
                    mp.pause();
                    state = "PAUSED_PLAYBACK";
                    focusPaused = change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT;
                }
            } catch (IllegalStateException ignored) { }
        }
    };

    private void takeFocus() {
        focusPaused = false;
        ((AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE)).requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
    }

    Player(Context ctx, Relay.Out out) { this.ctx = ctx; this.out = out; }

    void start() {
        Thread t = new Thread(() -> {
            while (true) {
                try (ServerSocket s = new ServerSocket(PORT, 8, InetAddress.getByName("127.0.0.1"))) {
                    while (true) {
                        final Socket c = s.accept();
                        new Thread(() -> { try { handle(c); } catch (Exception ignored) { } finally { try { c.close(); } catch (Exception ignored) { } } }, "r1link-player").start();
                    }
                } catch (Exception e) {
                    try { Thread.sleep(10000); } catch (InterruptedException ignored) { }
                }
            }
        }, "r1link-player-http");
        t.setDaemon(true);
        t.start();
    }

    private void handle(Socket c) throws Exception {
        c.setSoTimeout(5000);
        InputStream in = c.getInputStream();
        StringBuilder line = new StringBuilder();
        int ch, run = 0, total = 0;
        while ((ch = in.read()) >= 0 && ch != '\n' && line.length() < 512) line.append((char) ch);
        run = 1;
        while (run < 2 && total++ < 8192 && (ch = in.read()) >= 0) { if (ch == '\n') run++; else if (ch != '\r') run = 0; }
        String a = "", v = "", t = "";
        Matcher m = ARG.matcher(line.toString().replace(" HTTP", "& HTTP"));
        while (m.find()) { if (m.group(1).equals("a")) a = m.group(2); else if (m.group(1).equals("v")) v = m.group(2); else t = m.group(2); }
        JSONObject r;
        try { r = run(a, v, t); } catch (Exception e) { r = new JSONObject().put("success", false).put("message", String.valueOf(e.getMessage())); }
        byte[] b = r.toString().getBytes(UTF8);
        OutputStream o = c.getOutputStream();
        o.write(("HTTP/1.0 200 OK\r\nContent-Type: application/json\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(UTF8));
        o.write(b);
        o.flush();
        c.shutdownOutput();
    }

    private JSONObject run(String a, String v, String t) throws Exception {
        switch (a) {
            case "state": return state();
            case "play":
                if (!v.matches("[A-Za-z0-9_-]{11}")) throw new Exception("Mã video không hợp lệ");
                play(v);
                break;
            case "pause": case "resume": case "stop": case "seek": command(a, t); break;
            case "key": setKey(t); break;
            default: throw new Exception("Lệnh không được phép");
        }
        return new JSONObject().put("success", true);
    }

    synchronized JSONObject state() throws Exception {
        int pos = 0;
        if (mp != null && prepared) try { pos = offset + mp.getCurrentPosition() / 1000; } catch (IllegalStateException ignored) { }
        else if (mp != null) pos = offset;
        return new JSONObject().put("success", true).put("state", state).put("position", pos).put("duration", duration).put("failed", failed).put("key", key);
    }

    /** Máy chủ trả lời (gọi từ luồng đọc MQTT). */
    void onAnswer(JSONObject m) { if (asking.equals(m.optString("s"))) answers.offer(m); }

    private void play(String v) throws Exception {
        final int mine;
        String sid = UUID.randomUUID().toString();
        synchronized (this) {
            release();
            mine = ++turn;
            state = "TRANSITIONING"; failed = false; duration = 0; seekTo = -1; key = 0; offset = 0; baseUrl = null;
            answers.clear();
            asking = sid;
        }
        try {
            out.send(new JSONObject().put("s", sid).put("o", "yt").put("v", v));
            JSONObject r = null;
            long end = System.currentTimeMillis() + 25000;
            while (r == null && System.currentTimeMillis() < end && turn == mine) r = answers.poll(500, TimeUnit.MILLISECONDS);
            if (turn != mine) return; // bài khác đã được chọn, hoặc đã bấm dừng
            if (r == null) throw new Exception("Máy chủ không trả lời");
            if (r.optBoolean("skip")) { // trang nhạc thấy failed=true thì chuyển bài kế
                synchronized (this) { if (turn == mine) finish("STOPPED", true); }
                return;
            }
            String url = r.optString("url");
            if (!url.startsWith(PREFIX) && !url.startsWith(LAN_PREFIX)) throw new Exception(r.optString("err", "Không lấy được bài này"));
            synchronized (this) {
                if (turn != mine) return;
                duration = r.optInt("dur");
                baseUrl = url;
                open(url, mine);
            }
        } catch (Exception e) {
            synchronized (this) { if (turn == mine) { release(); state = "STOPPED"; failed = true; } }
            throw e;
        }
    }

    private void open(String url, final int mine) throws Exception {
        final MediaPlayer p = new MediaPlayer();
        mp = p;
        prepared = false;
        p.setWakeMode(ctx, PowerManager.PARTIAL_WAKE_LOCK);
        p.setAudioStreamType(AudioManager.STREAM_MUSIC);
        p.setOnPreparedListener(x -> {
            synchronized (this) {
                if (turn != mine) return;
                prepared = true;
                if (duration <= 0 && p.getDuration() > 0) duration = p.getDuration() / 1000;
                if (seekTo >= 0) p.seekTo(seekTo * 1000);
                if ("TRANSITIONING".equals(state)) { takeFocus(); p.start(); state = "PLAYING"; }
            }
            watchAibox(mine);
        });
        p.setOnCompletionListener(x -> { synchronized (this) { if (turn == mine) finish("STOPPED", false); } });
        p.setOnErrorListener((x, what, extra) -> {
            Log.w(TAG, "player error " + what + "/" + extra);
            synchronized (this) { if (turn == mine) finish("STOPPED", true); }
            return true;
        });
        p.setDataSource(url);
        p.prepareAsync();
    }

    private synchronized void command(String a, String t) throws Exception {
        if ("stop".equals(a)) { turn++; finish("STOPPED", false); return; }
        if (mp == null) throw new Exception("Loa chưa phát bài nào");
        if ("pause".equals(a)) { if (prepared && mp.isPlaying()) mp.pause(); state = "PAUSED_PLAYBACK"; focusPaused = false; }
        else if ("resume".equals(a)) { if (prepared) { takeFocus(); mp.start(); state = "PLAYING"; } else state = "TRANSITIONING"; }
        else {
            if (!t.matches("[0-9]{1,6}")) throw new Exception("Vị trí không hợp lệ");
            int s = Integer.parseInt(t);
            if (duration > 0) s = Math.min(s, Math.max(0, duration - 1));
            if (key != 0) reopen(s);                       // luồng đổi tông không tua được: xin luồng mới từ giây s
            else if (prepared) mp.seekTo(s * 1000); else seekTo = s;
        }
    }

    private synchronized void setKey(String t) throws Exception {
        if (!t.matches("-?[0-6]")) throw new Exception("Tông chỉ từ -6 đến 6");
        int k = Integer.parseInt(t);
        if (mp == null || baseUrl == null) throw new Exception("Loa chưa phát bài nào");
        if (k == key) return;
        int pos = offset;
        if (prepared) try { pos = offset + mp.getCurrentPosition() / 1000; } catch (IllegalStateException ignored) { }
        key = k;
        reopen(pos);
    }

    /** Mở lại bài đang phát ở giây s với tông hiện tại; đang dừng thì vẫn dừng. */
    private void reopen(int s) throws Exception {
        boolean paused = "PAUSED_PLAYBACK".equals(state);
        int mine = turn;
        release();
        if (key == 0) { offset = 0; seekTo = s; open(baseUrl, mine); }
        else { offset = s; seekTo = -1; open(baseUrl + "?k=" + key + "&t=" + s, mine); }
        state = paused ? "PAUSED_PLAYBACK" : "TRANSITIONING";
    }

    private void finish(String st, boolean bad) { release(); state = st; failed = bad; key = 0; offset = 0; baseUrl = null; }

    private void release() {
        MediaPlayer p = mp;
        mp = null;
        prepared = false;
        // the focus is kept: giving it back would start the paused cast again, also between two songs
        if (p != null) try { p.release(); } catch (Exception ignored) { }
        Ws w = watch;
        watch = null;
        if (w != null) new Thread(w::close).start(); // gửi khung đóng: không làm trên luồng chính
    }

    private synchronized void volume(int mine, float v) {
        if (turn == mine && mp != null && prepared) try { mp.setVolume(v, v); } catch (IllegalStateException ignored) { }
    }

    /** Nghe AI BOX trong lúc phát: trợ lý đang nghe/nói -> nhỏ tiếng; AI BOX phát nhạc của nó -> dừng. */
    private void watchAibox(final int mine) {
        new Thread(() -> {
            Ws w = null;
            try {
                w = new Ws("ws://127.0.0.1:8082/", null, 4000, 1 << 20);
                synchronized (this) { if (turn != mine || mp == null) { w.close(); return; } watch = w; }
                long quiet = System.currentTimeMillis() + 2500; // lúc mới nối AI BOX gửi lại trạng thái cũ
                while (turn == mine) {
                    JSONObject d;
                    try { d = new JSONObject(w.readText()); } catch (org.json.JSONException e) { continue; }
                    String type = d.optString("type");
                    if ("chat_state".equals(type)) {
                        String st = d.optString("state").toLowerCase(java.util.Locale.US);
                        boolean busy = st.contains("listen") || st.contains("speak") || st.contains("connect") || st.contains("think");
                        volume(mine, busy ? 0.12f : 1f);
                    } else if (("playback_state".equals(type) || "play_started".equals(type)) && System.currentTimeMillis() > quiet && d.optBoolean("is_playing")) {
                        synchronized (this) { if (turn == mine) { turn++; finish("STOPPED", false); } }
                        return;
                    }
                }
            } catch (Exception e) {
                volume(mine, 1f);
            } finally {
                if (w != null) w.close();
            }
        }, "r1link-watch").start();
    }
}
