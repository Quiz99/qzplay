package com.example.qzplay.r1link;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.IBinder;
import android.os.SystemClock;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Locale;

/**
 * R1 Link: loa tự nối ra máy chủ MQTT, báo trạng thái (IP, Wi-Fi...) mỗi 30 giây
 * vào r1/&lt;id&gt;/state (giữ lại), r1/&lt;id&gt;/online = online/offline, và khai báo
 * thiết bị cho Home Assistant (MQTT discovery). Chỉ nhận lệnh an toàn: refresh, ping.
 *
 * Cấu hình (một lần, lưu vào máy): am startservice -n com.example.qzplay.r1link/.LinkService
 *   --es host YOUR_SERVER_IP --ei port 1883 --es pass &lt;mật khẩu&gt;   (user mặc định = id)
 */
public class LinkService extends Service {
    private static final String TAG = "R1Link";
    static final String VERSION = "1.15";
    private static final long STATE_EVERY_MS = 30000;

    private volatile Thread worker;
    private volatile Mqtt mqtt;
    private volatile boolean stop;
    private String lastIp = "";

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && (intent.hasExtra("host") || intent.hasExtra("pass"))) saveConfig(intent);
        if (intent != null && intent.hasExtra("bundle")) prefs().edit().putInt("bundle", intent.getIntExtra("bundle", 0)).apply();
        scheduleKick();
        if (worker == null || !worker.isAlive()) {
            stop = false;
            worker = new Thread(() -> {
                while (!stop) {
                    try { loop(); } catch (Throwable e) { Log.e(TAG, "loop died", e); sleep(5000); }
                }
            }, "r1link");
            worker.start();
        } else if (intent != null && intent.hasExtra("host")) {
            Mqtt m = mqtt;
            if (m != null) m.close(); // nối lại với cấu hình mới
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        stop = true;
        Mqtt m = mqtt;
        if (m != null) m.close();
        super.onDestroy();
    }

    private SharedPreferences prefs() { return getSharedPreferences("r1link", MODE_PRIVATE); }

    private void saveConfig(Intent i) {
        SharedPreferences.Editor e = prefs().edit();
        if (i.hasExtra("host")) e.putString("host", i.getStringExtra("host"));
        if (i.hasExtra("port")) e.putInt("port", i.getIntExtra("port", 1883));
        if (i.hasExtra("user")) e.putString("user", i.getStringExtra("user"));
        if (i.hasExtra("pass")) e.putString("pass", i.getStringExtra("pass"));
        if (i.hasExtra("remote")) e.putString("remote", i.getStringExtra("remote"));
        e.apply();
    }

    /** Hẹn giờ 5 phút gọi lại dịch vụ, phòng khi hệ thống dừng nó. */
    private void scheduleKick() {
        AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
        Intent k = new Intent("com.example.qzplay.r1link.KICK").setClass(this, BootReceiver.class);
        PendingIntent pi = PendingIntent.getBroadcast(this, 0, k, PendingIntent.FLAG_UPDATE_CURRENT);
        am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + 300000, 300000, pi);
    }

    private String mac() {
        WifiInfo w = wifi();
        String m = w == null ? null : w.getMacAddress();
        return m == null ? "" : m.toLowerCase(Locale.US);
    }

    private WifiInfo wifi() {
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        return wm == null ? null : wm.getConnectionInfo();
    }

    private static String ipOf(int v) {
        return (v & 0xff) + "." + ((v >> 8) & 0xff) + "." + ((v >> 16) & 0xff) + "." + ((v >> 24) & 0xff);
    }

    private Relay relay;
    private Player player;
    private java.net.Socket openSock;
    private PairServer pairServer;
    private volatile JSONObject pair = new JSONObject();
    private volatile String base = "";
    private static final java.security.SecureRandom RNG = new java.security.SecureRandom();
    static final String DEFAULT_REMOTE = "wss://YOUR_MQTT_DOMAIN/";

    /** Mã ghép 6 số, đổi sau 10 phút hoặc khi vừa được dùng; R1 Hub đọc ở r1/<id>/pair. */
    private synchronized JSONObject newPair(String id) {
        try {
            pair = new JSONObject().put("id", id).put("name", "Phicomm R1 " + id.substring(Math.max(0, id.length() - 4)).toUpperCase(Locale.US))
                    .put("code", String.format(Locale.US, "%06d", RNG.nextInt(1000000)))
                    .put("exp", System.currentTimeMillis() / 1000 + 600);
        } catch (Exception ignored) { }
        return pair;
    }

    private Mqtt open(String url, int timeoutMs) throws java.io.IOException {
        if (url.startsWith("wss://") || url.startsWith("ws://")) {
            final Ws ws = new Ws(url, "mqtt", timeoutMs, 1 << 20);
            ws.sock.setSoTimeout(timeoutMs);
            openSock = ws.sock;
            return new Mqtt(ws.binaryInput(), ws.binaryOutput(), ws::close, 60);
        }
        String host = url;
        int port = 1883;
        int i = url.lastIndexOf(':');
        if (i > 0) { host = url.substring(0, i); port = Integer.parseInt(url.substring(i + 1)); }
        final java.net.Socket sock = new java.net.Socket();
        sock.connect(new java.net.InetSocketAddress(host, port), timeoutMs);
        sock.setTcpNoDelay(true);
        sock.setSoTimeout(timeoutMs);
        openSock = sock;
        return new Mqtt(sock.getInputStream(), sock.getOutputStream(), sock, 60);
    }

    private void loop() {
        long backoff = 2000;
        Relay.Out out = msg -> {
            Mqtt m = mqtt;
            if (m != null) try { m.publish(base + "/tx", msg.toString(), false); } catch (Exception e) { m.close(); }
        };
        if (player == null) { player = new Player(this, out); player.start(); Guard.start(); }
        relay = new Relay(out, player);
        while (!stop) {
            SharedPreferences p = prefs();
            String host = p.getString("host", ""), pass = p.getString("pass", "");
            String remote = p.getString("remote", DEFAULT_REMOTE);
            String mac = mac();
            if (pass.isEmpty() || mac.isEmpty()) { sleep(15000); continue; }
            final String id = "r1_" + mac.replace(":", "");
            String user = p.getString("user", id);
            base = "r1/" + id;
            if (pairServer == null) { newPair(id); pairServer = new PairServer(() -> pair); pairServer.start(); }
            // mạng nhà trước (TCP), không được thì qua Internet (WebSocket TLS)
            String[] targets = host.isEmpty() ? new String[]{remote} : new String[]{host + ":" + p.getInt("port", 1883), remote};
            Mqtt m = null;
            String via = "";
            for (String t : targets) {
                if (t == null || t.isEmpty()) continue;
                Mqtt c = null;
                try {
                    Log.i(TAG, "try " + t);
                    c = open(t, 8000);
                    c.connect(id, user, pass, base + "/online", "offline");
                    openSock.setSoTimeout(0); // từ đây luồng đọc chờ không hạn; tick() lo phát hiện mất kết nối
                    m = c;
                    via = t.startsWith("ws") ? "internet" : "lan";
                    break;
                } catch (Exception e) {
                    if (c != null) c.close();
                    Log.w(TAG, "connect " + t + ": " + e);
                }
            }
            if (m == null) { Log.i(TAG, "retry in " + backoff + " ms"); sleep(backoff); backoff = Math.min(backoff * 2, 60000); continue; }
            backoff = 2000;
            mqtt = m;
            final Mqtt cur = m;
            final boolean[] now = {false};
            try {
                cur.startReader((topic, payload) -> {
                    if (topic.endsWith("/rx")) { relay.onRx(payload); return; }
                    try {
                        JSONObject c = new JSONObject(payload);
                        String cmd = c.optString("cmd");
                        if ("refresh".equals(cmd)) now[0] = true;
                        else if ("pair_used".equals(cmd)) { newPair(id); cur.publish(base + "/pair", pair.toString(), true); }
                        else if ("announce".equals(cmd)) {
                            // add a speaker from anywhere: a fresh code, read aloud (only someone next to the speaker hears it)
                            newPair(id);
                            cur.publish(base + "/pair", pair.toString(), true);
                            String url = c.optString("url");
                            if (url.startsWith("https://YOUR_DOMAIN/say/")) speak(url);
                        }
                        else if ("update".equals(cmd)) update(cur, c.opt("id"));
                        else if ("ping".equals(cmd))
                            cur.publish(base + "/reply", new JSONObject().put("cmd", "ping").put("id", c.opt("id"))
                                    .put("t", System.currentTimeMillis()).toString(), false);
                    } catch (Exception e) {
                        Log.w(TAG, "cmd: " + e);
                    }
                }, () -> { });
                Log.i(TAG, "connected via " + via);
                cur.publish(base + "/online", "online", true);
                cur.subscribe(base + "/cmd");
                cur.subscribe(base + "/rx");
                cur.publish(base + "/pair", pair.toString(), true);
                lastIp = "";
                long next = 0, sweep = 0, page = 0;
                while (!stop && cur.tick()) {
                    long t = System.currentTimeMillis();
                    if (now[0] || t >= next) {
                        now[0] = false;
                        publishState(cur, id, base, mac, via);
                        next = t + STATE_EVERY_MS;
                    }
                    if (t >= sweep) {
                        relay.sweep();
                        if (pair.optLong("exp") * 1000 < t) { newPair(id); cur.publish(base + "/pair", pair.toString(), true); }
                        sweep = t + 10000;
                    }
                    if (t >= page && !updating) {
                        // trang Play Music (:8090) không tự chạy lại sau khi loa khởi động lại
                        new Thread(Ota::ensurePage, "r1link-page").start();
                        page = t + 300000;
                    }
                    sleep(500);
                }
            } catch (Exception e) {
                Log.w(TAG, "mqtt: " + e);
            } finally {
                cur.close();
                mqtt = null;
                relay.closeAll();
            }
            if (!stop) sleep(2000);
        }
    }

    private volatile boolean updating;

    /** OTA: tải gói cài từ máy chủ (HTTPS, kiểm SHA-256) rồi chạy install.sh qua shell AI BOX trên loa. */
    private void update(final Mqtt m, final Object reqId) {
        if (updating) return;
        updating = true;
        new Thread(() -> {
            String r;
            try { r = Ota.update(this); } catch (Exception e) { r = "error " + e.getMessage(); }
            Log.i(TAG, "update: " + r);
            try {
                m.publish(base + "/reply", new JSONObject().put("cmd", "update").put("id", reqId)
                        .put("result", r.length() > 600 ? r.substring(r.length() - 600) : r).toString(), false);
            } catch (Exception ignored) { }
            updating = false;
        }, "r1link-update").start();
    }

    /** Plays the spoken code; a very low music volume is raised for it and put back afterwards. */
    private void speak(final String url) {
        new Thread(() -> {
            android.media.AudioManager am = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE);
            int before = am.getStreamVolume(android.media.AudioManager.STREAM_MUSIC);
            android.media.MediaPlayer mp = new android.media.MediaPlayer();
            try {
                if (before < 6) am.setStreamVolume(android.media.AudioManager.STREAM_MUSIC, 6, 0);
                mp.setAudioStreamType(android.media.AudioManager.STREAM_MUSIC);
                mp.setDataSource(url);
                mp.prepare();
                final Object done = new Object();
                mp.setOnCompletionListener(x -> { synchronized (done) { done.notifyAll(); } });
                mp.start();
                synchronized (done) { done.wait(60000); }
            } catch (Exception e) {
                Log.w(TAG, "speak: " + e);
            } finally {
                mp.release();
                if (before < 6) am.setStreamVolume(android.media.AudioManager.STREAM_MUSIC, before, 0);
            }
        }, "r1link-say").start();
    }

    private void publishState(Mqtt m, String id, String base, String mac, String via) throws Exception {
        WifiInfo w = wifi();
        String ip = w == null ? "" : ipOf(w.getIpAddress());
        String ssid = w == null || w.getSSID() == null ? "" : w.getSSID().replace("\"", "");
        String aibox = "";
        try { aibox = getPackageManager().getPackageInfo("info.dourok.voicebot", 0).versionName; } catch (Exception ignored) { }
        JSONObject s = new JSONObject()
                .put("id", id).put("mac", mac).put("ip", ip).put("ssid", ssid)
                .put("rssi", w == null ? 0 : w.getRssi())
                .put("freq", w == null ? 0 : w.getFrequency())
                .put("link", w == null ? 0 : w.getLinkSpeed())
                .put("uptime", SystemClock.elapsedRealtime() / 1000)
                .put("aibox", aibox).put("app", VERSION).put("bundle", prefs().getInt("bundle", 0)).put("via", via)
                .put("page", ip.isEmpty() ? "" : "http://" + ip + ":8090/")
                .put("ts", System.currentTimeMillis() / 1000);
        m.publish(base + "/state", s.toString(), true);
        if (!ip.equals(lastIp)) { // IP đổi (hoặc mới nối): khai báo lại cho HA
            discovery(m, id, base, mac, ip, aibox);
            lastIp = ip;
        }
    }

    private void discovery(Mqtt m, String id, String base, String mac, String ip, String aibox) throws Exception {
        String tail = mac.replace(":", "");
        tail = tail.length() >= 4 ? tail.substring(tail.length() - 4).toUpperCase(Locale.US) : tail;
        JSONObject dev = new JSONObject()
                .put("identifiers", new JSONArray().put(id))
                .put("connections", new JSONArray().put(new JSONArray().put("mac").put(mac)))
                .put("name", "Phicomm R1 " + tail)
                .put("manufacturer", "Phicomm").put("model", "R1 (AI BOX)")
                .put("sw_version", "AI BOX " + aibox + " / R1 Link " + VERSION);
        if (!ip.isEmpty()) dev.put("configuration_url", "http://" + ip + ":8090/");
        sensor(m, id, base, dev, "ip", "IP", "{{ value_json.ip }}", "mdi:ip-network", null, null, null);
        sensor(m, id, base, dev, "rssi", "Wi-Fi RSSI", "{{ value_json.rssi }}", null, "signal_strength", "dBm", "diagnostic");
        sensor(m, id, base, dev, "ssid", "Wi-Fi", "{{ value_json.ssid }}", "mdi:wifi", null, null, "diagnostic");
        sensor(m, id, base, dev, "freq", "Wi-Fi tần số", "{{ value_json.freq }}", "mdi:sine-wave", "frequency", "MHz", "diagnostic");
    }

    private void sensor(Mqtt m, String id, String base, JSONObject dev, String key, String name, String tpl,
                        String icon, String devClass, String unit, String category) throws Exception {
        JSONObject c = new JSONObject()
                .put("name", name).put("unique_id", id + "_" + key).put("object_id", id + "_" + key)
                .put("state_topic", base + "/state").put("value_template", tpl)
                .put("json_attributes_topic", "ip".equals(key) ? base + "/state" : null)
                .put("availability_topic", base + "/online").put("device", dev);
        if (icon != null) c.put("icon", icon);
        if (devClass != null) c.put("device_class", devClass);
        if (unit != null) c.put("unit_of_measurement", unit).put("state_class", "measurement");
        if (category != null) c.put("entity_category", category);
        m.publish("homeassistant/sensor/" + id + "/" + key + "/config", c.toString(), true);
    }

    private static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException ignored) { }
    }
}
