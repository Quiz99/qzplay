package com.example.qzplay.r1karaoke;

import android.app.Service;
import android.content.Intent;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.net.wifi.WifiManager;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.Process;
import android.util.Log;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.SocketTimeoutException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/**
 * Chạy trên loa. Nhận giọng hát qua UDP và phát ra ngay, trộn chung với nhạc loa đang phát.
 * Gói vào: 'A' seq(4) thời điểm gửi(4) rồi PCM 16 bit mono 48 kHz | 'T' ms: độ sâu bộ đệm chống rung (0 = tự động)
 *          | 'C' + JSON {giong %, echo %, dai ms, lap %, nhac mức, duck nấc}: chỉnh hát (nhận từ máy nào trong mạng cũng được)
 *          | 'P' + 12 byte: ping, trả ngay 'Q' + đúng 12 byte đó + JSON (đo Wi-Fi im lặng, không phát gì).
 * Gói ra (mỗi 500 ms, về máy đang gửi): 'S' + chữ JSON số đo.
 * Không ai gửi trong 5 giây thì nhả loa; 10 phút thì tự tắt.
 */
public class SpeakerService extends Service {
    static final int PORT = 8110, RATE = 48000, BLOCK = 240;      // 5 ms
    private static final int CAP = RATE / 2;
    private final short[] ring = new short[CAP];
    private int head, size;                                       // khoá bằng ring
    private volatile boolean on, playing;
    private volatile int target = 15 * RATE / 1000;
    private volatile long lastPacket;
    private volatile InetAddress peer;
    private volatile int peerPort;
    private DatagramSocket socket;
    private int lost, late, dropped, gaps, got;
    private double jitter;
    private volatile boolean fast;
    private final int[] stat = new int[4];
    private volatile double outMs = -1;
    private volatile int trackMs, fifoMs;
    // đệm tự động: độ lệch giờ đến của các gói trong 2 giây gần nhất (ms), mức thêm khi vừa bị hụt
    private volatile boolean auto = true;
    private final double[] spread = new double[400];
    private int spreadN, spreadAt, autoGaps, calm;
    private double boost;
    // chỉnh hát: giọng (lần), echo (trộn, độ dài, độ lặp), bù âm lượng khi nhạc đổi mức
    private volatile float voice = 1f, echoMix = 0f, echoFb = .35f, comp = 1f;
    private volatile int echoLen = 180 * RATE / 1000, refLevel = -1, baseLevel = -1, duck;
    private final float[] line = new float[RATE / 2 + 1];
    private int lineAt;
    private float soft;
    private volatile int tong;       // tông nhạc đang phát (R1 Link Player trên loa), -6..6

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (!on) {
            on = true;
            lastPacket = System.nanoTime();
            new Thread(this::receive, "nhan").start();
            new Thread(this::watchKey, "tong").start();
        }
        return START_NOT_STICKY;
    }

    private void receive() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        PowerManager.WakeLock wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "r1karaoke");
        WifiManager.WifiLock wifi = ((WifiManager) getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "r1karaoke");
        wake.setReferenceCounted(false);
        wifi.setReferenceCounted(false);
        try {
            socket = new DatagramSocket(PORT);
            socket.setSoTimeout(1000);
            byte[] raw = new byte[2048];
            short[] one = new short[1024];
            DatagramPacket p = new DatagramPacket(raw, raw.length);
            int expect = 0, lastSent = 0;
            long lastAt = 0, stats = 0;
            while (on) {
                p.setLength(raw.length);
                try {
                    socket.receive(p);
                } catch (SocketTimeoutException e) {
                    long quiet = (System.nanoTime() - lastPacket) / 1000000000L;
                    if (quiet >= 5 && playing) {
                        playing = false;
                        if (fast) Fast.close();
                        wake.release();
                        wifi.release();
                    }
                    if (quiet >= 600) break;
                    continue;
                }
                long now = System.nanoTime();
                if (!p.getAddress().isSiteLocalAddress() || p.getLength() < 2) continue;
                ByteBuffer b = ByteBuffer.wrap(raw, 0, p.getLength()).order(ByteOrder.LITTLE_ENDIAN);
                byte kind = b.get();
                if (kind == 'C') { tune(new String(raw, 1, p.getLength() - 1, "UTF-8")); continue; }
                if (kind == 'P' && p.getLength() >= 13) {          // ping-pong: trả ngay, không đụng tới phần phát
                    byte[] q = new byte[13 + 32];
                    q[0] = 'Q';
                    System.arraycopy(raw, 1, q, 1, 12);
                    byte[] j = ("{\"hal\":" + pull() + "}").getBytes("UTF-8");
                    System.arraycopy(j, 0, q, 13, Math.min(j.length, 32));
                    socket.send(new DatagramPacket(q, 13 + Math.min(j.length, 32), p.getAddress(), p.getPort()));
                    continue;
                }
                // cùng điện thoại mở lượt mới (cổng khác): nhận luôn, không chờ lượt cũ hết hạn
                if (playing && peer != null && p.getAddress().equals(peer) && p.getPort() != peerPort) {
                    playing = false;
                    if (fast) Fast.close();
                }
                boolean mine = peer != null && p.getAddress().equals(peer) && p.getPort() == peerPort;
                if (playing && !mine) continue;                   // mỗi lúc một mic
                if (kind == 'T') {
                    int ms = b.get() & 255;
                    auto = ms == 0;
                    if (!auto) {
                        target = Math.max(1, Math.min(120, ms)) * RATE / 1000;
                        if (fast) Fast.reserve(target);
                    }
                    continue;
                }
                if (kind != 'A' || p.getLength() < 11) continue;
                int seq = b.getInt(), sent = b.getInt();
                if (!playing) {
                    peer = p.getAddress();
                    peerPort = p.getPort();
                    synchronized (ring) { head = size = 0; }
                    lost = late = dropped = gaps = got = 0;
                    spreadN = spreadAt = autoGaps = calm = 0;
                    boost = 0;
                    jitter = 0;
                    expect = seq;
                    lastAt = 0;
                    outMs = -1;
                    playing = true;
                    wake.acquire();
                    wifi.acquire();
                    fast = false;
                    if (pull() <= 512) {                          // HAL đã chỉnh nhỏ thì loa có bộ trộn nhanh
                        Fast.reserve(target);
                        fast = Fast.open(pull());
                    }
                    if (!fast) new Thread(this::play, "phat").start();
                }
                lastPacket = now;
                if (seq < expect) { late++; continue; }
                int gap = seq - expect;
                lost += seq - expect;
                expect = seq + 1;
                got++;
                if (lastAt != 0) jitter += (Math.abs((now - lastAt) / 1e6 - (sent - lastSent)) - jitter) / 16;
                lastAt = now;
                lastSent = sent;
                // giờ đến so với thời lượng tiếng (mỗi gói 5 ms): bắt cả Wi-Fi rung lẫn mic điện thoại trả tiếng thành cụm
                spread[spreadAt] = now / 1e6 - seq * (BLOCK * 1000.0 / RATE);
                spreadAt = (spreadAt + 1) % spread.length;
                if (spreadN < spread.length) spreadN++;
                int n = b.remaining() / 2;
                // ghi âm thử: có cờ /sdcard/playmusic/data/ghi (số giây) thì ghi nguyên luồng đến (mất gói = khoảng lặng), không phát ra loa
                if (rec == null && now - recCheck > 1000000000L) {
                    recCheck = now;
                    java.io.File flag = new java.io.File("/sdcard/playmusic/data/ghi");
                    if (flag.exists()) {
                        int secs = 20;
                        try (java.io.BufferedReader fr = new java.io.BufferedReader(new java.io.FileReader(flag))) { secs = Integer.parseInt(fr.readLine().trim()); } catch (Exception ignored) { }
                        flag.delete();
                        rec = new short[Math.max(1, Math.min(60, secs)) * RATE];
                        recAt = 0;
                    }
                }
                final boolean muted = rec != null;
                if (muted) {
                    for (int k = 0; k < Math.min(gap, 40) * n && recAt < rec.length; k++) rec[recAt++] = 0;
                    int pos = b.position();
                    for (int i = 0; i < n && recAt < rec.length; i++) rec[recAt++] = b.getShort(pos + 2 * i);
                    if (recAt >= rec.length) { final short[] done = rec; rec = null; new Thread(() -> saveWav(done), "ghi").start(); }
                }
                if (fast) {
                    for (int i = 0; i < n; i++) { short v = shape(b.getShort()); one[i] = muted ? 0 : v; }
                    Fast.push(one, n);
                } else synchronized (ring) {
                    if (size + n > CAP) { dropped += n; continue; }
                    for (int i = 0; i < n; i++) ring[(head + size + i) % CAP] = shape(b.getShort());
                    size += n;
                }
                if (now - stats > 500000000L) {
                    stats = now;
                    if (auto && spreadN >= 50) adapt();
                    if (fast) {
                        Fast.stats(stat);
                        fifoMs = stat[0] * 1000 / RATE;
                        gaps = stat[1];
                        dropped = stat[2];
                        trackMs = stat[3] * 2 * 1000 / RATE;      // hai lượt trong hàng đợi
                        outMs = stat[3] * 6 * 1000.0 / RATE;
                    }
                    byte[] s = ("S{\"nhanh\":" + fast + ",\"tu\":" + auto + ",\"dat\":" + target * 1000 / RATE + ",\"dem\":" + fifoMs + ",\"track\":" + trackMs + ",\"ra\":" + Math.round(outMs) + ",\"rung\":" + Math.round(jitter * 10) / 10.0
                            + ",\"mat\":" + lost + ",\"tre\":" + late + ",\"hut\":" + gaps + ",\"bo\":" + dropped + ",\"nhan\":" + got + ",\"nhac\":" + level() + ",\"nhacMax\":" + levelMax() + ",\"tong\":" + tong + "}").getBytes("UTF-8");
                    socket.send(new DatagramPacket(s, s.length, peer, peerPort));
                }
            }
        } catch (Exception e) {
            Log.w("R1Karaoke", "nhan: " + e);
        }
        on = playing = false;
        if (fast) Fast.close();
        if (socket != null) socket.close();
        if (wake.isHeld()) wake.release();
        if (wifi.isHeld()) wifi.release();
        stopSelf();
    }

    private short[] rec;
    private int recAt;
    private long recCheck;

    /** Ghi WAV 48 kHz mono 16-bit vào trang loa: http://<loa>:8090/ghi.wav */
    private static void saveWav(short[] x) {
        try {
            java.nio.ByteBuffer h = java.nio.ByteBuffer.allocate(44 + x.length * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN);
            h.put("RIFF".getBytes()).putInt(36 + x.length * 2).put("WAVEfmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1)
             .putInt(RATE).putInt(RATE * 2).putShort((short) 2).putShort((short) 16).put("data".getBytes()).putInt(x.length * 2);
            for (short v : x) h.putShort(v);
            java.io.File tmp = new java.io.File("/sdcard/playmusic/www/ghi.wav.tmp");
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(tmp)) { o.write(h.array()); }
            tmp.renameTo(new java.io.File("/sdcard/playmusic/www/ghi.wav"));
        } catch (Exception e) { Log.w("R1Karaoke", "ghi: " + e); }
    }

    // ---- chỉnh hát
    private AudioManager am() { return (AudioManager) getSystemService(AUDIO_SERVICE); }
    private int level() { return am().getStreamVolume(AudioManager.STREAM_MUSIC); }
    private int levelMax() { return am().getStreamMaxVolume(AudioManager.STREAM_MUSIC); }

    /** Gọi R1 Link Player trên chính loa (chỉ nghe ở 127.0.0.1:8096), trả dòng JSON cuối. */
    private String player(String q) {
        try (java.net.Socket c = new java.net.Socket()) {
            c.connect(new java.net.InetSocketAddress("127.0.0.1", 8096), 1000);
            c.setSoTimeout(5000);
            c.getOutputStream().write(("GET /?a=" + q + " HTTP/1.0\r\n\r\n").getBytes("UTF-8"));
            java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(c.getInputStream(), "UTF-8"));
            String line, last = "";
            while ((line = r.readLine()) != null) last = line;
            return last;
        } catch (Exception e) { return ""; }
    }

    /** Mỗi 2 giây hỏi tông đang phát (bài mới tự về tông gốc), để thanh Tông nhạc trên điện thoại khớp. */
    private void watchKey() {
        while (on) {
            String s = player("state");
            try { if (s.startsWith("{")) tong = new org.json.JSONObject(s).optInt("key", 0); } catch (Exception ignored) { }
            try { Thread.sleep(2000); } catch (InterruptedException e) { return; }
        }
    }

    /** Đường cong âm lượng nhạc mặc định của Android 5 (dB theo phần trăm mức). */
    private double curveDb(int idx) {
        double x = idx * 100.0 / Math.max(1, levelMax());
        double[][] c = {{1, -58}, {20, -40}, {60, -17}, {100, 0}};
        if (x <= c[0][0]) return -58 - (c[0][0] - x) * 6;
        for (int i = 1; i < c.length; i++)
            if (x <= c[i][0]) return c[i - 1][1] + (x - c[i - 1][0]) * (c[i][1] - c[i - 1][1]) / (c[i][0] - c[i - 1][0]);
        return 0;
    }

    private void tune(String text) {
        try {
            org.json.JSONObject j = new org.json.JSONObject(text);
            if (j.has("giong")) voice = (float) Math.max(0, Math.min(3, j.getDouble("giong") / 100));
            if (j.has("echo")) echoMix = (float) Math.max(0, Math.min(1, j.getDouble("echo") / 100));
            if (j.has("dai")) echoLen = (int) Math.max(60, Math.min(400, j.getInt("dai"))) * RATE / 1000;
            if (j.has("lap")) echoFb = (float) Math.max(0, Math.min(.8, j.getDouble("lap") / 100));
            boolean music = false;
            if (refLevel < 0 && (j.has("nhac") || j.has("duck"))) { refLevel = level(); baseLevel = refLevel; }
            if (j.has("nhac")) { baseLevel = Math.max(1, Math.min(levelMax(), j.getInt("nhac"))); music = true; }   // 0 thì giọng (chung luồng nhạc) cũng câm
            if (j.has("tong")) { final int k = Math.max(-6, Math.min(6, j.getInt("tong"))); new Thread(() -> player("key&t=" + k), "doi-tong").start(); }
            if (j.has("duck")) { duck = Math.max(0, Math.min(6, j.getInt("duck"))); music = true; }
            if (music) {
                int want = Math.max(1, baseLevel - duck);                   // ducking: hạ thêm vài nấc khi đang hát
                am().setStreamVolume(AudioManager.STREAM_MUSIC, want, 0);
                // nhạc nhỏ đi bao nhiêu dB thì giọng bù lại bấy nhiêu, tối đa 4 lần
                comp = (float) Math.min(4, Math.pow(10, (curveDb(refLevel) - curveDb(want)) / 20));
            }
        } catch (Exception e) {
            Log.w("R1Karaoke", "chinh: " + e);
        }
    }

    /** Một mẫu giọng: khuếch đại, echo (có lặp, mỗi lần tối dần và mềm đi), chống vỡ tiếng. */
    private short shape(short in) {
        float x = in / 32768f * voice * comp;
        float y = x;
        if (echoMix > 0) {
            int from = lineAt - echoLen;
            if (from < 0) from += line.length;
            float back = line[from];
            soft += (back - soft) * .35f;                               // lọc thấp trong vòng lặp: echo ấm, không chói
            y = x + back * echoMix;
            line[lineAt] = x + soft * echoFb;
        } else line[lineAt] = 0;
        lineAt = (lineAt + 1) % line.length;
        if (y > 1 || y < -1) y = (float) Math.tanh(y);                  // vượt ngưỡng: nén mềm thay vì vỡ
        return (short) (y * 32767);
    }

    /** Đệm tự động, mỗi nửa giây: mức 95% của độ dao động giờ đến (so với thời lượng tiếng) + 3 ms, cộng phần thêm khi vừa bị hụt; 5..60 ms. */
    private void adapt() {
        double[] v = java.util.Arrays.copyOf(spread, spreadN);
        java.util.Arrays.sort(v);
        double need = v[(int) (v.length * .95)] - v[0] + 3;
        if (gaps > autoGaps) { boost = Math.min(30, boost + 3); calm = 0; }   // vừa hụt: thêm
        else if (++calm >= 6) { boost = Math.max(0, boost - 1); calm = 0; }    // 3 giây êm: bớt dần
        autoGaps = gaps;
        int ms = (int) Math.round(Math.max(5, Math.min(60, need + boost)));
        target = ms * RATE / 1000;
        if (fast) Fast.reserve(target);
    }

    /** Mỗi lượt loa lấy bao nhiêu mẫu: 1024 gốc, 256 khi đã chỉnh HAL. */
    private int pull() {
        try {
            return Integer.parseInt(((AudioManager) getSystemService(AUDIO_SERVICE)).getProperty(AudioManager.PROPERTY_OUTPUT_FRAMES_PER_BUFFER));
        } catch (Exception e) {
            return 1024;
        }
    }

    private void play() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        int min = AudioTrack.getMinBufferSize(RATE, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
        AudioTrack t = new AudioTrack(AudioManager.STREAM_MUSIC, RATE, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT, min, AudioTrack.MODE_STREAM);
        short[] out = new short[BLOCK];
        // Android trên loa đòi bộ đệm tối thiểu 128 ms và chỉ bắt đầu phát khi đã đầy. Đổ đầy bằng im lặng một lần,
        // sau đó tự canh để trong đó chỉ còn đủ cho lượt lấy kế tiếp (mỗi lượt 1024 mẫu) cộng phần dự phòng "target".
        t.play();
        t.write(new short[min / 2], 0, min / 2);
        int pull = pull();
        outMs = pull * 6 * 1000.0 / RATE;                         // đệm của HAL: 6 lượt, luôn đầy
        long written = min / 2, sum = 0, n = 0;
        int over = 0;
        while (playing) {
            long head = t.getPlaybackHeadPosition() & 0xFFFFFFFFL;
            int level = (int) (written - head), want = pull + target;
            if (level >= want) {
                try { Thread.sleep(1); } catch (InterruptedException e) { break; }
                continue;
            }
            int have;
            synchronized (ring) {
                have = size;
                if (size >= BLOCK) {
                    over = size > 2 * BLOCK ? over + 1 : 0;       // đệm nhận dày lên kéo dài: bỏ bớt để trễ không cộng dồn
                    if (over > 20) { this.head = (this.head + BLOCK) % CAP; size -= BLOCK; dropped += BLOCK; over = 0; }
                    for (int k = 0; k < BLOCK; k++) out[k] = ring[(this.head + k) % CAP];
                    this.head = (this.head + BLOCK) % CAP;
                    size -= BLOCK;
                } else if (level < pull + BLOCK / 2) {                // sắp cạn mà chưa có tiếng: chêm im lặng
                    java.util.Arrays.fill(out, (short) 0);
                    gaps++;
                } else {
                    have = -1;
                }
            }
            if (have < 0) {
                try { Thread.sleep(1); } catch (InterruptedException e) { break; }
                continue;
            }
            t.write(out, 0, BLOCK);
            written += BLOCK;
            sum += level + BLOCK;
            if (++n % 100 == 0) { trackMs = (int) (sum / 100 * 1000 / RATE); sum = 0; }
            fifoMs = (fifoMs * 15 + have * 1000 / RATE) / 16;
        }
        t.release();
    }

    @Override public void onDestroy() {
        on = playing = false;
        if (socket != null) socket.close();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
