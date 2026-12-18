package com.example.qzplay.r1karaoke;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Bundle;
import android.os.Process;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.Collections;

/** Chạy trên điện thoại: gửi mic sang loa, và đo độ trễ thật (gửi tiếng tách, mic nghe lại từ loa). */
public class MicActivity extends Activity {
    private static final int RATE = SpeakerService.RATE, BLOCK = SpeakerService.BLOCK;
    private EditText ip;
    private Button sing, test, quiet, modeOn, modeOff;
    private TextView info, result;
    private volatile boolean running;
    private volatile float gain = 1f;
    private volatile int depth = 15;
    private volatile boolean autoDepth = true;
    private int sendDepth() { return autoDepth ? 0 : depth; }   // 0 = loa tự chọn
    private Thread worker;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int d = (int) (getResources().getDisplayMetrics().density * 18);
        box.setPadding(d, d, d, d);
        ip = new EditText(this);
        ip.setText(getPreferences(0).getString("ip", "YOUR_SPEAKER_IP"));
        ip.setSingleLine();
        box.addView(label("Địa chỉ loa"));
        box.addView(ip);
        modeOn = button("1. Bật chế độ hát trên loa", v -> mode(true));
        test = button("2. Đo độ trễ (có tiếng tách)", v -> begin(true));
        quiet = button("2b. Đo im lặng (loa không kêu)", v -> silent());
        sing = button("3. Hát thử", v -> begin(false));
        modeOff = button("4. Xong, trả loa về bình thường", v -> mode(false));
        box.addView(modeOn);
        box.addView(test);
        box.addView(quiet);
        box.addView(sing);
        box.addView(modeOff);
        box.addView(label("Âm lượng mic (thường để 100%, có Tự tăng giọng lo)"));
        box.addView(slider(400, 100, v -> gain = v / 100f));
        micLabel = label("Mic vào: chưa hát");
        box.addView(micLabel);
        box.addView(label("Bộ đệm chống rung (1–56 ms, càng nhỏ càng ít trễ nhưng dễ rè)"));
        android.widget.CheckBox auto = new android.widget.CheckBox(this);
        auto.setText("Đệm tự động (loa tự chọn theo Wi-Fi)");
        auto.setChecked(getPreferences(0).getBoolean("auto", true));
        autoDepth = auto.isChecked();
        SeekBar manual = slider(55, 9, v -> depth = v + 1);
        manual.setEnabled(!autoDepth);
        auto.setOnCheckedChangeListener((c, on) -> { autoDepth = on; manual.setEnabled(!on); getPreferences(0).edit().putBoolean("auto", on).apply(); });
        box.addView(auto);
        box.addView(manual);
        buildTuning(box);
        info = label("");
        result = label("Bấm 1 rồi chờ (lần đầu có thể tới 1 phút). Chỗ đông người: bấm 2b để đo không phát tiếng. Sau đó đặt điện thoại cách loa nửa mét, để loa vừa đủ nghe, bấm 2.\n\nKhi hát thử: cầm điện thoại xa loa hoặc quay mic ra phía khác, gần quá sẽ bị hú.");
        result.setTextSize(17);
        box.addView(info);
        box.addView(result);
        ScrollView s = new ScrollView(this);
        s.addView(box);
        setContentView(s);
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 1);
    }

    private interface Set { void to(int v); }
    // ---- CHỈNH HÁT: 3 thẻ Mic / Hiệu ứng / Nhạc. Mic + hiệu ứng chạy trên điện thoại (VoiceChain), nhạc + giọng trên loa.
    final VoiceChain chain = new VoiceChain();
    private final java.util.LinkedHashMap<String, SeekBar> knobs = new java.util.LinkedHashMap<>();
    private final java.util.HashMap<String, int[]> range = new java.util.HashMap<>();   // min, max
    private SeekBar musicKnob;
    private boolean musicTouched;
    private volatile int duckSteps;
    private TextView notchLabel, micLabel;
    private volatile long keyTouchedAt;

    // khoá, tên, đơn vị, nhỏ nhất, lớn nhất, mặc định, thẻ
    private static final Object[][] SPEC = {
        {"agc", "Tự tăng giọng: tối đa", "dB", 0, 40, 30, 0},
        {"gate", "Cổng cắt ồn", "dB", -80, -20, -55, 0}, {"hpf", "Cắt trầm (HPF)", "Hz", 0, 200, 100, 0},
        {"bass", "Bass (150 Hz)", "dB", -12, 12, 0, 0}, {"mid", "Mid (1,8 kHz)", "dB", -12, 12, 0, 0}, {"treble", "Treble (6,5 kHz)", "dB", -12, 12, 0, 0},
        {"thr", "Nén: ngưỡng", "dB", -40, 0, -18, 0}, {"ratio", "Nén: tỉ lệ", "x10", 10, 80, 30, 0},
        {"atk", "Nén: attack", "ms", 1, 50, 5, 0}, {"rls", "Nén: release", "ms", 20, 500, 120, 0},
        {"shift", "Chống hú: dịch tần", "Hz", 0, 8, 3, 0}, {"notch", "Chống hú: tự dò và lọc tiếng hú", "", 0, 1, 1, 0},
        {"echo", "Echo: mức", "%", 0, 100, 30, 1}, {"dai", "Echo: độ dài", "ms", 60, 500, 200, 1}, {"lap", "Echo: độ lặp", "%", 0, 80, 35, 1},
        {"rev", "Reverb: mức", "%", 0, 100, 20, 1}, {"room", "Reverb: độ rộng phòng", "%", 0, 100, 60, 1}, {"pre", "Reverb: pre-delay", "ms", 0, 100, 20, 1},
        {"rlow", "Reverb: cắt trầm", "Hz", 50, 500, 200, 1}, {"rhigh", "Reverb: cắt cao", "Hz", 2000, 12000, 6000, 1},
        {"nhac", "Âm lượng nhạc (giọng tự giữ độ to)", "", 1, 15, 6, 2}, {"giong", "Giọng trên loa", "%", 0, 300, 100, 2},
        {"duck", "Ducking: hạ nhạc khi hát", "nấc", 0, 6, 0, 2},
        {"tong", "Tông nhạc (YouTube trên loa)", "", -6, 6, 0, 2},
    };
    // nút chọn nhanh: tên rồi từng cặp khoá=giá trị
    private static final String[][] PRESETS = {
        {"Mặc định", "agc=30", "gate=-55", "hpf=100", "bass=0", "mid=0", "treble=0", "thr=-18", "ratio=30", "atk=5", "rls=120", "echo=30", "dai=200", "lap=35", "rev=20", "room=60", "pre=20", "rlow=200", "rhigh=6000"},
        {"Giọng nam", "hpf=80", "bass=2", "mid=-1", "treble=3", "thr=-20", "ratio=30", "echo=30", "dai=210", "lap=35", "rev=20", "room=55"},
        {"Giọng nữ", "hpf=120", "bass=-1", "mid=1", "treble=2", "thr=-18", "ratio=25", "echo=28", "dai=190", "lap=30", "rev=22", "room=60"},
        {"Bolero", "hpf=90", "bass=1", "mid=0", "treble=1", "thr=-20", "ratio=30", "echo=40", "dai=230", "lap=45", "rev=25", "room=65", "pre=30"},
        {"Sân khấu", "hpf=110", "bass=0", "mid=1", "treble=3", "thr=-22", "ratio=40", "echo=35", "dai=260", "lap=50", "rev=35", "room=85", "pre=40"},
        {"Tắt hiệu ứng", "agc=0", "gate=-80", "hpf=0", "bass=0", "mid=0", "treble=0", "ratio=10", "echo=0", "rev=0"},
    };

    private String show(String key, int v) {
        for (Object[] s : SPEC) if (s[0].equals(key)) {
            if ((key.equals("gate") && v <= -80) || (key.equals("hpf") && v <= 0) || (key.equals("ratio") && v <= 10) || (key.equals("duck") && v == 0) || (key.equals("shift") && v == 0) || (key.equals("agc") && v == 0) || (key.equals("notch") && v == 0)) return s[1] + ": tắt";
            if (key.equals("notch")) return s[1] + ": bật";
            if (key.equals("tong")) return s[1] + ": " + (v == 0 ? "gốc" : (v > 0 ? "+" : "") + v + " nửa cung" + (v > 0 ? " (cao hơn)" : " (thấp hơn)"));
            if (key.equals("ratio")) return s[1] + ": " + (v / 10.0) + ":1";
            if (key.equals("bass") || key.equals("mid") || key.equals("treble")) return s[1] + ": " + (v > 0 ? "+" : "") + v + " dB";
            return s[1] + ": " + v + (s[2].toString().isEmpty() ? "" : " " + s[2]);
        }
        return key;
    }

    private int value(String key) { return knobs.get(key).getProgress() + range.get(key)[0]; }

    private void buildTuning(LinearLayout box) {
        box.addView(label("CHỈNH HÁT"));
        LinearLayout tabs = new LinearLayout(this);
        LinearLayout[] pages = {new LinearLayout(this), new LinearLayout(this), new LinearLayout(this)};
        String[] names = {"Mic", "Hiệu ứng", "Nhạc"};
        Button[] tb = new Button[3];
        for (int i = 0; i < 3; i++) {
            final int k = i;
            pages[i].setOrientation(LinearLayout.VERTICAL);
            tb[i] = button(names[i], v -> { for (int j = 0; j < 3; j++) { pages[j].setVisibility(j == k ? View.VISIBLE : View.GONE); tb[j].setAlpha(j == k ? 1f : .55f); } });
            tabs.addView(tb[i], new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        }
        box.addView(tabs);
        // nút chọn nhanh (2 hàng)
        for (int row = 0; row < 2; row++) {
            LinearLayout line = new LinearLayout(this);
            for (int i = row * 3; i < row * 3 + 3; i++) {
                String[] p = PRESETS[i];
                Button pb = button(p[0], v -> {
                    for (int j = 1; j < p.length; j++) { String[] kv = p[j].split("="); SeekBar s = knobs.get(kv[0]); s.setProgress(Integer.parseInt(kv[1]) - range.get(kv[0])[0]); }
                    apply(false);
                });
                pb.setTextSize(12);
                line.addView(pb, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
            }
            box.addView(line);
        }
        android.content.SharedPreferences sp = getPreferences(0);
        for (Object[] s : SPEC) {
            String key = (String) s[0];
            int min = (int) s[3], max = (int) s[4], def = (int) s[5];
            range.put(key, new int[]{min, max});
            TextView name = label("");
            SeekBar bar = new SeekBar(this);
            bar.setMax(max - min);
            bar.setProgress(Math.max(0, Math.min(max - min, sp.getInt("k_" + key, def) - min)));
            name.setText(show(key, bar.getProgress() + min));
            bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
                public void onProgressChanged(SeekBar b, int p, boolean user) {
                    name.setText(show(key, p + min));
                    if (user && key.equals("tong")) { keyTouchedAt = System.currentTimeMillis(); return; }   // gửi khi thả tay: mỗi lần đổi loa mở lại luồng
                    if (user) { if (key.equals("nhac")) musicTouched = true; apply(key.equals("nhac") || key.equals("giong")); }
                }
                public void onStartTrackingTouch(SeekBar b) { }
                public void onStopTrackingTouch(SeekBar b) {
                    if (key.equals("tong")) { keyTouchedAt = System.currentTimeMillis(); send("{\"tong\":" + (b.getProgress() + min) + "}"); }
                }
            });
            knobs.put(key, bar);
            pages[(int) s[6]].addView(name);
            pages[(int) s[6]].addView(bar);
        }
        musicKnob = knobs.get("nhac");
        notchLabel = label("Lọc hú đang đặt: chưa có");
        pages[0].addView(notchLabel);
        pages[0].addView(button("Xoá các lọc hú (khi đã đổi chỗ đứng)", v -> { chain.clearNotches = true; notchLabel.setText("Lọc hú đang đặt: chưa có"); }));
        for (LinearLayout p : pages) box.addView(p);
        tb[0].performClick();
        apply(true);
    }

    /** Đẩy thông số vào chuỗi xử lý; gửi phần của loa khi cần. Lưu lại trên điện thoại. */
    private void apply(boolean speakerToo) {
        VoiceChain c = chain;
        c.agcMaxDb = value("agc"); c.gateDb = value("gate"); c.hpfHz = value("hpf");
        c.bassDb = value("bass"); c.midDb = value("mid"); c.trebleDb = value("treble");
        c.compThrDb = value("thr"); c.compRatio = value("ratio") / 10f; c.compAttackMs = value("atk"); c.compReleaseMs = value("rls");
        c.echoMix = value("echo") / 100f; c.echoMs = value("dai"); c.echoFb = value("lap") / 100f;
        c.revMix = value("rev") / 100f; c.revSize = value("room") / 100f; c.revPreMs = value("pre"); c.revLowHz = value("rlow"); c.revHighHz = value("rhigh");
        duckSteps = value("duck");
        c.shiftHz = value("shift"); c.autoNotch = value("notch") == 1;
        android.content.SharedPreferences.Editor e = getPreferences(0).edit();
        for (String k : knobs.keySet()) if ((!k.equals("nhac") || musicTouched) && !k.equals("tong")) e.putInt("k_" + k, value(k));   // tông theo bài, không lưu
        e.apply();
        // loa: giọng (lần), echo trên loa tắt (đã làm trên điện thoại), nhạc khi người dùng đã chạm
        send("{\"giong\":" + value("giong") + ",\"echo\":0" + (musicTouched ? ",\"nhac\":" + value("nhac") : "") + "}");
    }

    private void send(String json) {
        String host = ip.getText().toString().trim();
        new Thread(() -> {
            try (DatagramSocket s = new DatagramSocket()) {
                byte[] d = ("C" + json).getBytes("UTF-8");
                s.send(new DatagramPacket(d, d.length, InetAddress.getByName(host), SpeakerService.PORT));
            } catch (Exception ignored) { /* chưa cùng mạng: lần sau gửi lại */ }
        }, "chinh").start();
    }

    private TextView label(String t) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setPadding(0, 24, 0, 8);
        return v;
    }

    private Button button(String t, View.OnClickListener l) {
        Button v = new Button(this);
        v.setText(t);
        v.setOnClickListener(l);
        return v;
    }

    private SeekBar slider(int max, int at, Set set) {
        SeekBar v = new SeekBar(this);
        v.setMax(max);
        v.setProgress(at);
        set.to(at);
        v.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onProgressChanged(SeekBar s, int p, boolean u) { set.to(p); }
            public void onStartTrackingTouch(SeekBar s) { }
            public void onStopTrackingTouch(SeekBar s) { }
        });
        return v;
    }

    private void mode(boolean on) {
        if (running) return;
        String host = ip.getText().toString().trim();
        Button b = on ? modeOn : modeOff;
        b.setEnabled(false);
        result.setText(on ? "Đang bật chế độ hát trên loa, chờ tới 1 phút…" : "Đang trả loa về bình thường…");
        new Thread(() -> {
            String t;
            try {
                Mode.set(host, on);
                t = on ? "Loa đã sẵn sàng. Bấm 2 để đo, hoặc 3 để hát." : "Đã tắt nhận giọng. Loa về bình thường hẳn ở lần khởi động lại sau.";
            } catch (Exception e) {
                t = "Lỗi: " + e.getMessage();
            }
            final String text = t;
            runOnUiThread(() -> { b.setEnabled(true); result.setText(text); });
        }).start();
    }

    private void begin(boolean measure) {
        if (running) { running = false; return; }
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 1);
            return;
        }
        String host = ip.getText().toString().trim();
        getPreferences(0).edit().putString("ip", host).apply();
        running = true;
        (measure ? test : sing).setText("Dừng");
        (measure ? sing : test).setEnabled(false);
        worker = new Thread(() -> {
            String end;
            try {
                end = work(host, measure);
            } catch (Exception e) {
                end = "Lỗi: " + e.getMessage();
            }
            running = false;
            final String text = end;
            runOnUiThread(() -> {
                test.setText("2. Đo độ trễ (có tiếng tách)");
                sing.setText("3. Hát thử");
                test.setEnabled(true);
                sing.setEnabled(true);
                if (text != null) result.setText(text);
            });
        }, "mic");
        worker.start();
    }

    private AudioRecord mic() {
        int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
        int[] from = Build.VERSION.SDK_INT >= 29 ? new int[]{MediaRecorder.AudioSource.VOICE_PERFORMANCE, MediaRecorder.AudioSource.UNPROCESSED, MediaRecorder.AudioSource.MIC}
                : new int[]{MediaRecorder.AudioSource.VOICE_RECOGNITION, MediaRecorder.AudioSource.MIC};
        for (int s : from) {
            AudioRecord r = new AudioRecord(s, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, min);
            if (r.getState() == AudioRecord.STATE_INITIALIZED) return r;
            r.release();
        }
        throw new IllegalStateException("không mở được mic");
    }

    private String work(String host, boolean measure) throws Exception {
        boolean low = Mode.wake(host);
        if (!low) runOnUiThread(() -> result.setText("Loa chưa ở chế độ trễ thấp (vừa khởi động lại?): vẫn hát được nhưng trễ hơn. Bấm 1 để bật."));
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        InetAddress to = InetAddress.getByName(host);
        AudioRecord r = mic();
        DatagramSocket s = new DatagramSocket();
        final boolean[] answered = {false};
        Thread listen = new Thread(() -> {
            byte[] raw = new byte[512];
            DatagramPacket p = new DatagramPacket(raw, raw.length);
            while (running) {
                try {
                    p.setLength(raw.length);
                    s.receive(p);
                    answered[0] = true;
                    org.json.JSONObject j = new org.json.JSONObject(new String(raw, 1, p.getLength() - 1, "UTF-8"));
                    final String t = (j.optBoolean("tu") ? "Đệm tự động " + j.optInt("dat") + " ms. " : "") + "Loa: đệm " + j.getInt("dem") + " ms, khâu phát " + (j.getInt("track") + j.getInt("ra")) + " ms, Wi-Fi rung " + j.getDouble("rung")
                            + " ms, mất " + j.getInt("mat") + " gói, hụt " + j.getInt("hut") + " lần";
                    final int nhac = j.optInt("nhac", -1), nhacMax = j.optInt("nhacMax", 15), tong = j.optInt("tong", 0);
                    runOnUiThread(() -> {
                        info.setText(t);
                        SeekBar kb = knobs.get("tong");   // bài mới tự về tông gốc: thanh theo loa (trừ lúc vừa kéo)
                        if (kb != null && System.currentTimeMillis() - keyTouchedAt > 6000 && kb.getProgress() != tong + 6) kb.setProgress(tong + 6);
                        if (notchLabel != null) { String n = chain.notchInfo; notchLabel.setText("Lọc hú đang đặt: " + (n.isEmpty() ? "chưa có" : n)); }
                        if (micLabel != null) micLabel.setText("Mic vào: " + Math.round(chain.inDb) + " dB (đỉnh), đang tự tăng +" + Math.round(chain.agcDb) + " dB"
                                + (chain.inDb < -45 ? " — giọng nhỏ, cầm sát miệng hơn" : ""));
                        if (nhac >= 1 && musicKnob != null && !musicTouched) { range.put("nhac", new int[]{1, nhacMax}); musicKnob.setMax(nhacMax - 1); musicKnob.setProgress(nhac - 1); }
                    });
                } catch (Exception e) {
                    if (s.isClosed()) return;
                }
            }
        }, "so-do");
        listen.start();
        short[] in = new short[BLOCK];
        float[] fx = new float[BLOCK];
        long lastVoice = 0;
        boolean ducked = false;
        ArrayList<Double> found = new ArrayList<>();
        int seq = 0, sentDepth = -1, beeps = 0;
        long t0 = System.nanoTime(), beepAt = 0;
        double noise = 1e4;
        boolean waiting = false;
        final int every = 160, warm = 300;       // 0,8 giây một tiếng, bỏ 1,5 giây đầu
        try {
            r.startRecording();
            while (running) {
                int n = 0;
                while (n < BLOCK) {
                    int k = r.read(in, n, BLOCK - n);
                    if (k <= 0) throw new IllegalStateException("mic ngừng");
                    n += k;
                }
                long now = System.nanoTime();
                if (sendDepth() != sentDepth) {
                    sentDepth = sendDepth();
                    byte[] t = {'T', (byte) sentDepth};
                    s.send(new DatagramPacket(t, 2, to, SpeakerService.PORT));
                }
                ByteBuffer b = ByteBuffer.allocate(9 + BLOCK * 2).order(ByteOrder.LITTLE_ENDIAN);
                b.put((byte) 'A').putInt(seq).putInt((int) ((now - t0) / 1000000L));
                if (measure) {
                    // nghe: năng lượng quanh 2 kHz trong 5 ms so với nền
                    double w = 2 * Math.PI * 2000 / RATE, re = 0, im = 0;
                    for (int i = 0; i < BLOCK; i++) { re += in[i] * Math.cos(w * i); im += in[i] * Math.sin(w * i); }
                    double e = re * re + im * im;
                    double ms = (now - beepAt) / 1e6;
                    if (waiting && ms > 15 && e > noise * 30 && e > 1e9) { found.add(ms); waiting = false; }
                    else if (waiting && ms > 600) waiting = false;
                    else if (!waiting && (seq - warm) % every > 120) noise = noise * .95 + e * .05;
                    boolean beep = seq >= warm && (seq - warm) % every == 0;
                    for (int i = 0; i < BLOCK; i++) b.putShort((short) (beep ? 14000 * Math.sin(w * i) * Math.sin(Math.PI * i / BLOCK) : 0));
                    if (beep) {
                        if (++beeps > 15) break;
                        beepAt = System.nanoTime();
                        waiting = true;
                    }
                } else {
                    for (int i = 0; i < BLOCK; i++) fx[i] = in[i] / 32768f * gain;
                    chain.process(fx, BLOCK);
                    for (int i = 0; i < BLOCK; i++) b.putShort((short) Math.max(-32767, Math.min(32767, fx[i] * 32767)));
                    // ducking: đang hát thì báo loa hạ nhạc; im 1,5 giây thì trả lại
                    if (duckSteps > 0) {
                        long nowMs = System.currentTimeMillis();
                        if (chain.voiceActive) lastVoice = nowMs;
                        boolean want = nowMs - lastVoice < 1500;
                        if (want != ducked) { ducked = want; send("{\"duck\":" + (want ? duckSteps : 0) + "}"); }
                    }
                }
                s.send(new DatagramPacket(b.array(), b.position(), to, SpeakerService.PORT));
                seq++;
                if (seq == 600 && !answered[0]) return "Loa không trả lời ở " + host + ". Bấm bước 1 trước, và kiểm tra điện thoại cùng Wi-Fi với loa.";
            }
        } finally {
            running = false;
            r.release();
            s.close();
            if (ducked) send("{\"duck\":0}");
        }
        if (!measure) return null;
        if (found.size() < 5) return "Chỉ nghe được " + found.size() + "/15 tiếng tách. Tăng âm lượng loa hoặc để điện thoại gần hơn rồi đo lại.";
        Collections.sort(found);
        double mid = found.get(found.size() / 2);
        return String.format(java.util.Locale.US, "ĐỘ TRỄ THẬT: %.0f ms\n(từ %.0f đến %.0f ms, nghe được %d/15 tiếng)\n\n%s", mid, found.get(0), found.get(found.size() - 1), found.size(),
                mid < 100 ? "Tốt: hát được." : mid <= 150 ? "Tạm: hát được nhưng nghe hơi lệch." : "Quá trễ để hát thoải mái.");
    }

    // ---- Đo im lặng: Wi-Fi (ping-pong), mic điện thoại (mốc thời gian của Android), trong loa (luồng im lặng). Không phát tiếng nào.
    private void silent() {
        if (running) { running = false; return; }
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 1);
            return;
        }
        String host = ip.getText().toString().trim();
        getPreferences(0).edit().putString("ip", host).apply();
        running = true;
        quiet.setText("Dừng");
        test.setEnabled(false);
        sing.setEnabled(false);
        result.setText("Đang đo im lặng (khoảng 15 giây)…");
        new Thread(() -> {
            String end;
            try { end = silentWork(host); } catch (Exception e) { end = "Lỗi: " + e.getMessage(); }
            running = false;
            final String text = end;
            runOnUiThread(() -> {
                quiet.setText("2b. Đo im lặng (loa không kêu)");
                test.setEnabled(true);
                sing.setEnabled(true);
                result.setText(text);
            });
        }, "im-lang").start();
    }

    private static double pick(ArrayList<Double> v, double q) { return v.get(Math.min(v.size() - 1, (int) (v.size() * q))); }

    private String silentWork(String host) throws Exception {
        Mode.wake(host);
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        InetAddress to = InetAddress.getByName(host);
        DatagramSocket s = new DatagramSocket();
        s.setSoTimeout(300);
        final ArrayList<Double> rtt = new ArrayList<>();
        final java.util.HashSet<Integer> seen = new java.util.HashSet<>();   // Wi-Fi đôi khi gửi lặp một gói: mỗi ping chỉ tính một lần
        final org.json.JSONObject[] last = {null};
        Thread listen = new Thread(() -> {
            byte[] raw = new byte[512];
            DatagramPacket p = new DatagramPacket(raw, raw.length);
            while (!s.isClosed()) {
                try {
                    p.setLength(raw.length);
                    s.receive(p);
                    long now = System.nanoTime();
                    if (raw[0] == 'Q' && p.getLength() >= 13) {
                        int id = ByteBuffer.wrap(raw, 1, 4).order(ByteOrder.LITTLE_ENDIAN).getInt();
                        long sent = ByteBuffer.wrap(raw, 5, 8).order(ByteOrder.LITTLE_ENDIAN).getLong();
                        synchronized (rtt) { if (seen.add(id)) rtt.add((now - sent) / 1e6); }
                    } else if (raw[0] == 'S') {
                        last[0] = new org.json.JSONObject(new String(raw, 1, p.getLength() - 1, "UTF-8"));
                    }
                } catch (Exception e) { /* hết giờ chờ: nghe tiếp */ }
            }
        }, "pong");
        listen.start();
        try {
            // 1) Wi-Fi: 250 ping, mỗi 20 ms
            final int pings = 250;
            for (int i = 0; i < pings && running; i++) {
                ByteBuffer b = ByteBuffer.allocate(13).order(ByteOrder.LITTLE_ENDIAN);
                b.put((byte) 'P').putInt(i).putLong(System.nanoTime());
                s.send(new DatagramPacket(b.array(), 13, to, SpeakerService.PORT));
                Thread.sleep(20);
            }
            Thread.sleep(400);
            ArrayList<Double> v;
            synchronized (rtt) { v = new ArrayList<>(rtt); }
            if (v.isEmpty()) return "Loa không trả lời ping ở " + host + ". Bấm 1 trước, và kiểm tra điện thoại đang ở Wi-Fi nhà (không phải 4G).";
            Collections.sort(v);
            double med = pick(v, .5), p95 = pick(v, .95), max = v.get(v.size() - 1);
            int lost = pings - v.size();

            // 2) mic điện thoại + trong loa: mic thu để đo giờ, gửi sang loa toàn im lặng trong 8 giây
            AudioRecord r = mic();
            short[] in = new short[BLOCK];
            ArrayList<Double> micMs = new ArrayList<>();
            long frames = 0, t0 = System.nanoTime();
            int seq = 0;
            byte[] tdepth = {'T', (byte) sendDepth()};
            s.send(new DatagramPacket(tdepth, 2, to, SpeakerService.PORT));
            r.startRecording();
            android.media.AudioTimestamp ts = new android.media.AudioTimestamp();
            try {
                while (running && System.nanoTime() - t0 < 8_000_000_000L) {
                    int n = 0;
                    while (n < BLOCK) {
                        int k = r.read(in, n, BLOCK - n);
                        if (k <= 0) throw new IllegalStateException("mic ngừng");
                        n += k;
                    }
                    frames += BLOCK;
                    long now = System.nanoTime();
                    // mốc của Android: khung thứ framePosition được thu lúc nanoTime -> khung vừa đọc thu lúc nào
                    if (Build.VERSION.SDK_INT >= 24 && seq % 20 == 0 && r.getTimestamp(ts, android.media.AudioTimestamp.TIMEBASE_MONOTONIC) == AudioRecord.SUCCESS) {
                        double capturedAt = ts.nanoTime + (frames - ts.framePosition) * 1e9 / RATE;
                        double ms = (now - capturedAt) / 1e6;
                        if (ms > 0 && ms < 500) micMs.add(ms);
                    }
                    ByteBuffer b = ByteBuffer.allocate(9 + BLOCK * 2).order(ByteOrder.LITTLE_ENDIAN);
                    b.put((byte) 'A').putInt(seq++).putInt((int) ((now - t0) / 1000000L));   // PCM để 0: im lặng
                    s.send(new DatagramPacket(b.array(), b.capacity(), to, SpeakerService.PORT));
                }
            } finally {
                r.stop();
                r.release();
            }
            Thread.sleep(700);
            double mic;
            String micNote;
            if (!micMs.isEmpty()) { Collections.sort(micMs); mic = pick(micMs, .5); micNote = "đo bằng mốc thời gian"; }
            else { mic = r.getBufferSizeInFrames() * 1000.0 / RATE / 2 + 5; micNote = "ước theo bộ đệm mic"; }
            org.json.JSONObject j = last[0];
            if (j == null) return String.format(java.util.Locale.US, "Wi-Fi khứ hồi %.1f ms nhưng loa không gửi số đo phần phát. Bấm 1 rồi đo lại.", med);
            int dem = j.optBoolean("tu") ? j.optInt("dat", j.getInt("dem")) : j.getInt("dem"), phat = j.getInt("track") + j.getInt("ra"), hut = j.getInt("hut");
            String mode = j.optBoolean("tu") ? "tự động" : "chỉnh tay";
            double total = mic + med / 2 + dem + phat;
            return String.format(java.util.Locale.US,
                    "ĐO IM LẶNG\n\nWi-Fi khứ hồi: %.1f ms (95%%: %.1f, lớn nhất %.1f), mất %d/%d gói\n→ một chiều ≈ %.1f ms\n\nMic điện thoại: %.0f ms (%s)\nLoa: đệm %d ms (%s) + khâu phát %d ms, hụt %d lần\n\nƯỚC TỔNG: %.0f ms\n%s",
                    med, p95, max, lost, pings, med / 2, mic, micNote, dem, mode, phat, hut, total,
                    total < 60 ? "Rất tốt: gần như không nhận ra trễ." : total < 100 ? "Tốt: hát được." : total <= 150 ? "Tạm: hát được nhưng nghe hơi lệch." : "Quá trễ để hát thoải mái.");
        } finally {
            s.close();
        }
    }

    @Override protected void onStop() {
        super.onStop();
        running = false;
    }
}
