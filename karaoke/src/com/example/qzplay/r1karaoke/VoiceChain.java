package com.example.qzplay.r1karaoke;

/**
 * Chuỗi xử lý giọng hát trên điện thoại (48 kHz, mono), chạy trước khi gửi sang loa:
 *   HPF -> Tự tăng giọng (AGC) -> Noise gate -> EQ 3 dải -> Lọc hú tự động -> Compressor -> [giọng gốc + Echo + Reverb] -> Dịch tần -> Limiter
 * Thông số đọc từ các trường volatile (giao diện đổi bất cứ lúc nào), bộ lọc tính lại khi thông số đổi.
 */
final class VoiceChain {
    static final int RATE = 48000;

    // ---- thông số (giao diện ghi)
    volatile float agcMaxDb = 30;           // tự tăng giọng: tăng tối đa bao nhiêu dB (0 là tắt)
    volatile float agcTargetDb = -6;        // đỉnh giọng muốn đạt sau khi tăng
    volatile float inDb = -120, agcDb = 0;  // cho giao diện: mức mic vào (đỉnh) và đang tăng bao nhiêu
    volatile float gateRelDb = 25;          // cổng tương đối: tiếng nhỏ hơn đỉnh giọng vừa hát chừng này dB thì coi là nền (nhạc lọt, ồn)
    volatile float gateDb = -55;            // ngưỡng cổng cắt ồn; <= -80 là tắt
    volatile float hpfHz = 100;             // cắt trầm; <= 0 là tắt
    volatile float bassDb = 0, midDb = 0, trebleDb = 0;
    volatile float compThrDb = -18, compRatio = 3, compAttackMs = 5, compReleaseMs = 120;   // ratio <= 1 là tắt
    volatile float echoMix = .3f, echoMs = 200, echoFb = .35f;
    volatile float revMix = .2f, revSize = .6f, revPreMs = 20, revLowHz = 200, revHighHz = 6000;
    volatile boolean voiceActive;           // cổng đang mở (đang hát): dùng cho ducking
    // ---- chống hú
    volatile float shiftHz = 3;             // dịch tần 0..8 Hz (0 là tắt): phá vòng hồi tiếp loa -> mic
    volatile boolean autoNotch = true;      // tự dò tiếng hú và đặt lọc khấc
    volatile boolean clearNotches;          // giao diện bật để xoá hết lọc
    volatile String notchInfo = "";         // "1250 Hz -12 dB, ..." cho giao diện
    final AntiHowl howl = new AntiHowl();

    // ---- trạng thái
    private final Biquad hpf = new Biquad(), bass = new Biquad(), mid = new Biquad(), treble = new Biquad();
    private final Biquad revLow = new Biquad(), revHigh = new Biquad();
    private float sHpf = -1, sBass = 99, sMid = 99, sTreble = 99, sRevLow = -1, sRevHigh = -1;
    private float env, gateGain = 1, compEnvDb = -120, limGain = 1;
    private int gateHold;
    private float agcPeak = 1e-3f, agcGain = 1, inPeak, voiceRef;
    private final float[] echo = new float[RATE];         // tối đa 1 giây
    private int echoAt;
    private float echoSoft;
    private final float[] pre = new float[RATE / 5];      // pre-delay tối đa 200 ms
    private int preAt;
    // reverb kiểu Freeverb rút gọn: 4 comb song song + 2 allpass nối tiếp (độ dài theo 44,1 kHz, nhân lên 48 kHz)
    private final float[][] comb = {new float[1215], new float[1293], new float[1390], new float[1476]};
    private final int[] combAt = new int[4];
    private final float[] combLp = new float[4];
    private final float[][] ap = {new float[605], new float[480]};
    private final int[] apAt = new int[2];

    private static float db(float d) { return (float) Math.pow(10, d / 20); }

    private void refresh() {
        if (hpfHz != sHpf) { sHpf = hpfHz; if (hpfHz > 0) hpf.highPass(hpfHz, .707f); }
        if (bassDb != sBass) { sBass = bassDb; bass.lowShelf(150, bassDb); }
        if (midDb != sMid) { sMid = midDb; mid.peak(1800, .9f, midDb); }
        if (trebleDb != sTreble) { sTreble = trebleDb; treble.highShelf(6500, trebleDb); }
        if (revLowHz != sRevLow) { sRevLow = revLowHz; revLow.highPass(Math.max(20, revLowHz), .707f); }
        if (revHighHz != sRevHigh) { sRevHigh = revHighHz; revHigh.lowPass(Math.min(18000, revHighHz), .707f); }
    }

    /** Xử lý một khối, ghi đè lên chính mảng (giá trị -1..1). */
    void process(float[] x, int n) {
        refresh();
        final float gThr = db(gateDb), gFloor = db(-40);
        final float atk = (float) Math.exp(-1.0 / (RATE * .001)), rel = (float) Math.exp(-1.0 / (RATE * .1));
        final float gOpen = (float) Math.exp(-1.0 / (RATE * .002)), gClose = (float) Math.exp(-1.0 / (RATE * .15));
        final float cA = (float) Math.exp(-1.0 / (RATE * Math.max(.1, compAttackMs) / 1000)), cR = (float) Math.exp(-1.0 / (RATE * Math.max(5, compReleaseMs) / 1000));
        final boolean comp = compRatio > 1.01f;
        final float makeup = comp ? db(-compThrDb * (1 - 1 / compRatio) / 2) : 1;
        final int eLen = Math.max(1, Math.min(echo.length - 1, (int) (echoMs * RATE / 1000)));
        final int pLen = Math.max(1, Math.min(pre.length - 1, (int) (revPreMs * RATE / 1000)));
        final float fb = .7f + .28f * Math.max(0, Math.min(1, revSize)), damp = .25f;
        final float lRel = (float) Math.exp(-1.0 / (RATE * .05)), ceiling = db(-1);
        final float refDecay = (float) Math.pow(10, -1.0 / 20 / RATE), gRel = gateRelDb > 0 ? db(-gateRelDb) : 0;   // mốc giọng tụt 1 dB/giây
        final float pkDecay = (float) Math.pow(10, -3.0 / 20 / RATE);                 // đỉnh nhớ tụt 3 dB/giây
        final float agcDown = (float) Math.exp(-1.0 / (RATE * .01)), agcUp = (float) Math.exp(-1.0 / (RATE * .4));
        final float agcMax = agcMaxDb > 0 ? db(agcMaxDb) : 1, agcTarget = db(agcTargetDb);
        boolean open = false;
        float blockPeak = 0;
        for (int i = 0; i < n; i++) {
            float s = x[i];
            // 1) cắt trầm trước: tiếng ù/chạm máy không làm sai bộ đo mức
            if (hpfHz > 0) s = hpf.run(s);
            // 1b) tự tăng giọng: theo đỉnh giọng gần đây (nhớ lâu, tụt chậm) kéo lên mức chuẩn, không quá agcMaxDb
            float a0 = Math.abs(s);
            if (a0 > blockPeak) blockPeak = a0;
            agcPeak = a0 > agcPeak ? a0 : agcPeak * pkDecay;
            float wantG = Math.max(1, Math.min(agcMax, agcTarget / Math.max(agcPeak, 1e-6f)));
            agcGain = wantG < agcGain ? agcDown * agcGain + (1 - agcDown) * wantG : agcUp * agcGain + (1 - agcUp) * wantG;
            s *= agcGain;
            // 2) noise gate (sau khi đã tăng): theo dõi đường bao, mở nhanh, giữ 100 ms, đóng chậm; khi đóng chỉ hạ 40 dB (không cắt cụt)
            float a = Math.abs(s);
            env = a > env ? atk * env + (1 - atk) * a : rel * env + (1 - rel) * a;
            float want;
            voiceRef = a > voiceRef ? a : voiceRef * refDecay;
            float thr = Math.max(gThr, voiceRef * gRel);
            if (gateDb <= -80 || env > thr) { want = 1; gateHold = RATE / 10; }
            else if (gateHold > 0) { want = 1; gateHold--; }
            else want = gFloor;
            gateGain = want > gateGain ? gOpen * gateGain + (1 - gOpen) * want : gClose * gateGain + (1 - gClose) * want;
            if (gateGain > .5f) open = true;
            s *= gateGain;
            // 3) EQ
            if (bassDb != 0) s = bass.run(s);
            if (midDb != 0) s = mid.run(s);
            if (trebleDb != 0) s = treble.run(s);
            // 3b) lọc hú: các lọc khấc đã đặt, rồi đưa mẫu vào bộ dò
            s = howl.filter(s);
            if (autoNotch) howl.feed(s);
            // 4) compressor (theo dB, đỉnh)
            if (comp) {
                float lvl = 20 * (float) Math.log10(Math.abs(s) + 1e-9f);
                compEnvDb = lvl > compEnvDb ? cA * compEnvDb + (1 - cA) * lvl : cR * compEnvDb + (1 - cR) * lvl;
                float over = compEnvDb - compThrDb;
                if (over > 0) s *= db(-over * (1 - 1 / compRatio));
                s *= makeup;
            }
            float dry = s, wet = 0;
            // 5a) echo: mỗi lần lặp tối dần và mềm đi
            if (echoMix > 0) {
                int from = echoAt - eLen; if (from < 0) from += echo.length;
                float back = echo[from];
                echoSoft += (back - echoSoft) * .35f;
                echo[echoAt] = dry + echoSoft * echoFb;
                wet += back * echoMix;
            } else echo[echoAt] = 0;
            echoAt = (echoAt + 1) % echo.length;
            // 5b) reverb: pre-delay -> cắt trầm/cao -> 4 comb -> 2 allpass
            if (revMix > 0) {
                int from = preAt - pLen; if (from < 0) from += pre.length;
                float in = revHigh.run(revLow.run(pre[from])) * .15f;
                pre[preAt] = dry;
                float r = 0;
                for (int c = 0; c < 4; c++) {
                    float[] buf = comb[c];
                    float o = buf[combAt[c]];
                    combLp[c] = o * (1 - damp) + combLp[c] * damp;
                    buf[combAt[c]] = in + combLp[c] * fb;
                    combAt[c] = (combAt[c] + 1) % buf.length;
                    r += o;
                }
                for (int k = 0; k < 2; k++) {
                    float[] buf = ap[k];
                    float b = buf[apAt[k]];
                    float o = -r + b;
                    buf[apAt[k]] = r + b * .5f;
                    apAt[k] = (apAt[k] + 1) % buf.length;
                    r = o;
                }
                wet += r * revMix;
            } else pre[preAt] = 0;
            preAt = (preAt + 1) % pre.length;
            // 6) limiter: không vượt -1 dBFS, nhả trong 50 ms; cuối cùng nén mềm cho chắc
            float y = dry + wet;
            // 5c) dịch tần vài Hz: mỗi vòng loa -> mic tần số lệch đi một chút nên không cộng dồn thành hú
            if (shiftHz > 0) y = howl.shift(y, shiftHz);
            float peak = Math.abs(y) * limGain;
            if (peak > ceiling) limGain = ceiling / Math.abs(y);
            else limGain = lRel * limGain + (1 - lRel);
            y *= limGain;
            if (y > 1 || y < -1) y = (float) Math.tanh(y);
            x[i] = y;
        }
        voiceActive = open;
        inPeak = Math.max(blockPeak, inPeak * .9f);
        inDb = 20 * (float) Math.log10(inPeak + 1e-9f);
        agcDb = 20 * (float) Math.log10(agcGain);
        if (clearNotches) { clearNotches = false; howl.clear(); }
        notchInfo = howl.info();
    }

    /** Chống hú: dịch tần bằng biến đổi Hilbert (2 chuỗi allpass) + dò tiếng hú bằng FFT rồi đặt lọc khấc. */
    static final class AntiHowl {
        // ---- dịch tần (hệ số Hilbert allpass của Olli Niemitalo)
        private static final double[] A1 = {.6923878, .9360654322959, .9882295226860, .9987488452737};
        private static final double[] A2 = {.4021921162426, .8561710882420, .9722909545651, .9952884791278};
        private final double[][] st1 = new double[4][4], st2 = new double[4][4];   // x1 x2 y1 y2 mỗi tầng
        private double delayed, phase;

        private static double chain(double x, double[] a, double[][] st) {
            for (int k = 0; k < 4; k++) {
                double[] z = st[k];
                double c = a[k] * a[k];
                double y = c * (x + z[3]) - z[1];
                z[1] = z[0]; z[0] = x; z[3] = z[2]; z[2] = y;
                x = y;
            }
            return x;
        }

        float shift(float x, float hz) {
            double i = delayed;
            delayed = chain(x, A1, st1);
            double q = chain(x, A2, st2);
            phase += 2 * Math.PI * hz / RATE;
            if (phase > 2 * Math.PI) phase -= 2 * Math.PI;
            return (float) (i * Math.cos(phase) - q * Math.sin(phase));
        }

        // ---- lọc khấc
        static final int MAX = 8;
        private final Biquad[] notch = new Biquad[MAX];
        private final float[] nHz = new float[MAX], nDb = new float[MAX];
        private int count, next;

        float filter(float s) {
            for (int k = 0; k < count; k++) s = notch[k].run(s);
            return s;
        }

        void clear() { count = 0; next = 0; track = -1; hits = 0; }

        String info() {
            if (count == 0) return "";
            StringBuilder b = new StringBuilder();
            for (int k = 0; k < count; k++) b.append(k == 0 ? "" : ", ").append(Math.round(nHz[k])).append(" Hz ").append(Math.round(nDb[k])).append(" dB");
            return b.toString();
        }

        int notches() { return count; }

        /** Đặt (hoặc khoét sâu thêm) một lọc khấc ở tần số f. */
        void place(float f) {
            for (int k = 0; k < count; k++) if (Math.abs(nHz[k] - f) < f * .03f) {
                nDb[k] = Math.max(-24, nDb[k] - 6);
                nHz[k] = (nHz[k] + f) / 2;
                notch[k].peak(nHz[k], 14, nDb[k]);
                return;
            }
            int k = count < MAX ? count++ : next;
            next = (k + 1) % MAX;
            if (notch[k] == null) notch[k] = new Biquad();
            nHz[k] = f; nDb[k] = -10;
            notch[k].peak(f, 14, nDb[k]);
        }

        // ---- dò: FFT 2048 điểm, bước 1024 mẫu (21 ms)
        static final int N = 2048, HOP = 1024;
        private final float[] ring = new float[N];
        private final double[] win = new double[N], re = new double[N], im = new double[N];
        private int at, fill;
        private double track = -1, trackDb;
        private int hits;
        private double sumF;

        AntiHowl() { for (int i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)); }

        void feed(float s) {
            ring[at] = s;
            at = (at + 1) % N;
            if (++fill >= HOP) { fill = 0; analyse(); }
        }

        private double db(int k) { return 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-20); }

        private void analyse() {
            for (int i = 0; i < N; i++) { re[i] = ring[(at + i) % N] * win[i]; im[i] = 0; }
            fft(re, im);
            int lo = (int) (150.0 * N / RATE), hi = (int) (10000.0 * N / RATE);
            int k = lo; double best = -999, sum = 0;
            for (int b = lo; b <= hi; b++) { double p = re[b] * re[b] + im[b] * im[b]; sum += p; double d = 10 * Math.log10(p + 1e-20); if (d > best) { best = d; k = b; } }
            double avg = 10 * Math.log10(sum / (hi - lo + 1) + 1e-20);
            // mức tuyệt đối: Hann 2048 điểm, sóng sin biên độ 1 cho khoảng 54 dB; dưới -45 dBFS bỏ qua
            boolean cand = best > 54 - 45 && k > lo && k < hi;
            double l = 0, r = 0, f = 0;
            if (cand) {
                // tiếng hú là một sóng sin đứng yên: nhọn (xa đỉnh 4 ô đã tụt sâu), vượt hẳn nền, không có hoạ âm mạnh như giọng hát
                double side = Math.max(db(Math.max(lo, k - 4)), db(Math.min(hi, k + 4)));
                double harm = -999;
                for (int m = 2; m <= 3; m++) { int h = k * m; if (h + 1 < N / 2) harm = Math.max(harm, Math.max(db(h), Math.max(db(h - 1), db(h + 1)))); }
                int sub = k / 2; if (sub > 2) harm = Math.max(harm, Math.max(db(sub), Math.max(db(sub - 1), db(sub + 1))));
                cand = best - avg > 20 && best - side > 18 && best - harm > 12;
                l = db(k - 1); r = db(k + 1);
                f = k + .5 * (l - r) / (l - 2 * best + r);    // nội suy parabol
            }
            if (!cand) { hits = 0; track = -1; return; }
            // khi bật dịch tần, tiếng hú trượt dần vài Hz mỗi vòng: cho phép bám theo tới 1,5 ô (35 Hz) mỗi bước
            if (track >= 0 && Math.abs(f - track) < 1.5 && best > trackDb - 3) {
                hits++;
                sumF += f;
                track = f;
                trackDb = Math.max(trackDb - .5, best);
            } else { track = f; trackDb = best; hits = 1; sumF = f; }
            // nhọn, không hoạ âm, giữ quanh một tần số, không nhỏ đi trong ~250 ms: hú -> đặt lọc ở tần số trung bình
            if (hits >= 12) { place((float) (sumF / hits * RATE / N)); hits = 0; track = -1; }
        }

        /** FFT cơ số 2 tại chỗ. */
        static void fft(double[] re, double[] im) {
            int n = re.length;
            for (int i = 1, j = 0; i < n; i++) {
                int bit = n >> 1;
                for (; (j & bit) != 0; bit >>= 1) j ^= bit;
                j ^= bit;
                if (i < j) { double t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
            }
            for (int len = 2; len <= n; len <<= 1) {
                double ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
                for (int i = 0; i < n; i += len) {
                    double cr = 1, ci = 0;
                    for (int j = 0; j < len / 2; j++) {
                        int a = i + j, b = a + len / 2;
                        double xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
                        re[b] = re[a] - xr; im[b] = im[a] - xi;
                        re[a] += xr; im[a] += xi;
                        double t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
                    }
                }
            }
        }
    }

    /** Bộ lọc bậc hai (công thức RBJ). */
    static final class Biquad {
        private float b0 = 1, b1, b2, a1, a2, z1, z2;

        float run(float x) {
            float y = b0 * x + z1;
            z1 = b1 * x - a1 * y + z2;
            z2 = b2 * x - a2 * y;
            return y;
        }

        private void set(double B0, double B1, double B2, double A0, double A1, double A2) {
            b0 = (float) (B0 / A0); b1 = (float) (B1 / A0); b2 = (float) (B2 / A0); a1 = (float) (A1 / A0); a2 = (float) (A2 / A0);
        }

        void highPass(float f, float q) {
            double w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / (2 * q);
            set((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
        }

        void lowPass(float f, float q) {
            double w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / (2 * q);
            set((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al);
        }

        void peak(float f, float q, float gainDb) {
            double A = Math.pow(10, gainDb / 40), w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / (2 * q);
            set(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A);
        }

        void lowShelf(float f, float gainDb) {
            double A = Math.pow(10, gainDb / 40), w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / 2 * Math.sqrt(2), s = 2 * Math.sqrt(A) * al;
            set(A * ((A + 1) - (A - 1) * c + s), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - s),
                (A + 1) + (A - 1) * c + s, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - s);
        }

        void highShelf(float f, float gainDb) {
            double A = Math.pow(10, gainDb / 40), w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / 2 * Math.sqrt(2), s = 2 * Math.sqrt(A) * al;
            set(A * ((A + 1) + (A - 1) * c + s), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - s),
                (A + 1) - (A - 1) * c + s, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - s);
        }
    }
}
