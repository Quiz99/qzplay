package com.example.qzplay.r1playmusic;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.app.PictureInPictureParams;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.util.Rational;
import java.io.OutputStream;
import org.json.JSONObject;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.widget.Toast;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.content.Context;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Play Media R1 for the phone: the speaker's Play Media page in a WebView.
 *
 * YouTube refuses to play embedded videos on a page whose address is a private IP (error 150), so the page is
 * opened under the name PAGE_HOST and every request for that name is passed on to the speaker
 * (full edition: http://SPEAKER:8090, the page then talks to AI BOX on the speaker; user edition: the server's
 * http://SERVER:8100, YouTube on the phone only, no speaker).
 * Only GET requests are passed on (WebView does not hand over POST bodies); the page uses GET only.
 */
public class MainActivity extends Activity {
    // full edition: the page comes from the speaker; user edition: from the server (see Flavor, made by build_apk.py)
    static final String PAGE_HOST = Flavor.PAGE_HOST;
    static final String DEFAULT_SPEAKER = Flavor.DEFAULT_HOST;
    static final Pattern IPV4 = Pattern.compile("^(25[0-5]|2[0-4]\\d|1?\\d?\\d)(\\.(25[0-5]|2[0-4]\\d|1?\\d?\\d)){3}$");

    static MainActivity current;
    WebView web;
    boolean phonePlaying;
    FrameLayout root;
    View fullscreen;
    WebChromeClient.CustomViewCallback fullscreenDone;
    SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("r1", MODE_PRIVATE);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0f0f0f"));
        current = this;
        WebView.setWebContentsDebuggingEnabled(true); // chrome://inspect over USB, to find out what a phone does
        web = new KeepVisibleWebView(this);
        // The page runs in a separate renderer process. By default its priority is dropped when the app is not visible
        // and Android then freezes it (the music stops). Keep it important while the app is in the background.
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        webBox = new FullscreenBox(this, true);
        webBox.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        turn = new Turn();
        root.addView(webBox, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        getWindow().setStatusBarColor(Color.parseColor("#0f0f0f"));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        // normal cache: thumbnails and YouTube's player files are kept on the phone (WebView limits the size itself);
        // the page from the speaker is sent with "Cache-Control: no-store", so it is always fresh
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " R1PlayMusicApp/1.0");
        web.addJavascriptInterface(new Bridge(), "R1App");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());

        if (state != null) web.restoreState(state);
        else open();
        if (FOLLOW) findSpeaker(null);
        checkUpdate(false);
    }

    String speaker() { return prefs.getString("speaker", DEFAULT_SPEAKER); }

    // ---- R1 Link: the speaker reports its IP to the server (MQTT); R1 Hub lists the speakers at HUB.
    // The full edition looks there when it starts and when the page does not open, so a new IP needs no typing.
    static final boolean FOLLOW = "loa".equals(Flavor.TARGET);
    static final String HUB = "http://YOUR_SERVER_IP:8100/r1/speakers.json";
    volatile boolean hubTried;

    // ---- remote control (R1 Hub, https://YOUR_DOMAIN): paired once at home, then usable anywhere
    static final String REMOTE_HOST = "YOUR_DOMAIN";
    static final String REMOTE = "https://" + REMOTE_HOST;
    volatile String pageHost = "";
    volatile boolean speakerMode; // the page has "Loa" chosen: the volume keys go to the speaker

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (speakerMode && (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN)
                && !(Build.VERSION.SDK_INT >= 24 && isInPictureInPictureMode())) {
            if (e.getAction() == KeyEvent.ACTION_DOWN)
                web.evaluateJavascript("window.R1AppVolumeKey && window.R1AppVolumeKey(" + (k == KeyEvent.KEYCODE_VOLUME_UP ? 1 : -1) + ")", null);
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    boolean paired() { return FOLLOW && !prefs.getString("remote_token", "").isEmpty(); }

    void openRemote() {
        String id = prefs.getString("speaker_id", "");
        web.loadUrl(REMOTE + "/app/?app=1" + (id.isEmpty() ? "" : "&dev=" + Uri.encode(id)));
    }

    /** At home: read the pairing code from the speaker (:8095, or :8091 on R1 Link 1.5 and older; home network only) and hand it to R1 Hub. */
    void pairRemote() {
        new Thread(() -> {
            String text;
            boolean ok = false;
            try {
                JSONObject code;
                try { code = new JSONObject(httpText("http://" + speaker() + ":8095/pair", null, null)); }
                catch (Exception e8095) { code = new JSONObject(httpText("http://" + speaker() + ":8091/pair", null, null)); } // R1 Link <= 1.5
                JSONObject body = new JSONObject().put("id", code.getString("id")).put("code", code.getString("code"))
                        .put("name", (Build.MANUFACTURER + " " + Build.MODEL).trim());
                String token = prefs.getString("remote_token", "");
                JSONObject r = new JSONObject(httpText(REMOTE + "/api/pair", body.toString(), token.isEmpty() ? null : token));
                SharedPreferences.Editor e = prefs.edit().putString("speaker_id", code.getString("id"));
                if (!r.isNull("token") && !r.optString("token").isEmpty()) e.putString("remote_token", r.getString("token"));
                e.apply();
                ok = true;
                text = "Đã ghép " + code.optString("name", "loa") + ": khi ra ngoài, app tự chuyển sang điều khiển từ xa.";
            } catch (Exception e) {
                text = "Không ghép được: " + e.getMessage();
            }
            final boolean fOk = ok;
            final String fText = text;
            runOnUiThread(() -> web.evaluateJavascript("window.R1AppPaired && window.R1AppPaired(" + fOk + ", " + JSONObject.quote(fText) + ")", null));
        }).start();
    }

    volatile boolean installing;

    void toPage(String fn, String args) {
        runOnUiThread(() -> { if (REMOTE_HOST.equals(pageHost)) web.evaluateJavascript("window." + fn + " && window." + fn + "(" + args + ")", null); });
    }

    /** Add-speaker page: install R1 Link on a speaker in this Wi-Fi that only has AI BOX, then pair this phone with it. */
    void installSpeaker(String ip, String key) {
        if (installing) return;
        installing = true;
        new Thread(() -> {
            try {
                Installer.Progress p = t -> toPage("R1AppInstall", "'step', " + JSONObject.quote(t));
                String id = Installer.install(ip, key, p);
                p.step("Đang chờ loa nối máy chủ…");
                Exception last = null;
                for (int i = 0; i < 12; i++) {
                    Thread.sleep(i == 0 ? 8000 : 5000);
                    try {
                        // the hub publishes nothing about a speaker before it is online: ask it first, wrong codes are counted
                        JSONObject code = new JSONObject(httpText("http://" + ip + ":8095/pair", null, null));
                        if (!id.equals(code.getString("id"))) throw new Exception("Loa khác đang trả lời ở " + ip);
                        if (!new JSONObject(httpText(REMOTE + "/api/ready", new JSONObject().put("id", id).toString(), null)).optBoolean("ready")) continue;
                        String token = prefs.getString("remote_token", "");
                        JSONObject r = new JSONObject(httpText(REMOTE + "/api/pair", new JSONObject().put("id", id).put("code", code.getString("code"))
                                .put("name", (Build.MANUFACTURER + " " + Build.MODEL).trim()).put("device", prefs.getString("device_id", "")).toString(),
                                token.isEmpty() ? null : token));
                        SharedPreferences.Editor e = prefs.edit().putString("speaker_id", id).putString("speaker", ip);
                        if (!r.isNull("token") && !r.optString("token").isEmpty()) e.putString("remote_token", r.getString("token"));
                        e.apply();
                        toPage("R1AppInstall", "'done', " + JSONObject.quote(id));
                        return;
                    } catch (Exception e) { last = e; }
                }
                throw new Exception("Đã cài xong nhưng loa chưa nối được máy chủ" + (last == null ? "" : ": " + last.getMessage()));
            } catch (Exception e) {
                toPage("R1AppInstall", "'error', " + JSONObject.quote(String.valueOf(e.getMessage())));
            } finally { installing = false; }
        }).start();
    }

    /** Small HTTP helper: GET, or POST of a JSON body; throws with the server's text on an error. */
    static String httpText(String url, String post, String bearer) throws Exception { return httpText(url, post, bearer, 15000); }

    static String httpText(String url, String post, String bearer, int readMs) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(5000);
        c.setReadTimeout(readMs);
        c.setUseCaches(false);
        if (bearer != null) c.setRequestProperty("Authorization", "Bearer " + bearer);
        if (post != null) {
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            try (java.io.OutputStream o = c.getOutputStream()) { o.write(post.getBytes("UTF-8")); }
        }
        int st = c.getResponseCode();
        InputStream in = st >= 400 ? c.getErrorStream() : c.getInputStream();
        StringBuilder sb = new StringBuilder();
        if (in != null) try (InputStream i = in) {
            byte[] buf = new byte[4096];
            int n;
            while ((n = i.read(buf)) > 0 && sb.length() < 200000) sb.append(new String(buf, 0, n, "UTF-8"));
        }
        if (st >= 400) throw new Exception(sb.length() > 0 && sb.length() < 200 ? sb.toString() : "lỗi " + st);
        return sb.toString();
    }

    /** Looks the speaker up in R1 Hub; a new IP is saved and the page opened again, otherwise onFail runs. */
    void findSpeaker(Runnable onFail) {
        new Thread(() -> {
            String ip = null, id = null;
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(HUB).openConnection();
                c.setConnectTimeout(3000);
                c.setReadTimeout(5000);
                c.setUseCaches(false);
                StringBuilder sb = new StringBuilder();
                try (InputStream in = c.getInputStream()) {
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0) sb.append(new String(buf, 0, n, "UTF-8"));
                }
                org.json.JSONArray list = new JSONObject(sb.toString()).getJSONArray("speakers");
                String want = prefs.getString("speaker_id", "");
                for (int i = 0; i < list.length(); i++) {
                    JSONObject r = list.getJSONObject(i);
                    String rip = r.optString("ip");
                    if (!IPV4.matcher(rip).matches()) continue;
                    boolean mine = !want.isEmpty() && want.equals(r.optString("id"));
                    boolean first = want.isEmpty() && ip == null && r.optBoolean("online");
                    // the speaker this phone used last (same IP) counts as its own
                    boolean same = want.isEmpty() && rip.equals(speaker());
                    if (mine || same || first) { ip = rip; id = r.optString("id"); if (mine || same) break; }
                }
            } catch (Exception e) { /* not at home, or the server is off */ }
            if (ip != null && !ip.equals(speaker())) {
                prefs.edit().putString("speaker", ip).putString("speaker_id", id).apply();
                runOnUiThread(this::open);
            } else {
                if (id != null) prefs.edit().putString("speaker_id", id).apply();
                if (onFail != null) onFail.run();
            }
        }).start();
    }

    void open() {
        web.loadUrl("http://" + PAGE_HOST + "/?app=1&loa=" + speaker());
    }

    void askSpeaker(String note) {
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        input.setText(speaker());
        new AlertDialog.Builder(this)
            .setTitle("Địa chỉ IP của " + Flavor.TARGET)
            .setMessage(note)
            .setView(input)
            .setPositiveButton("Lưu", (d, w) -> {
                String ip = input.getText().toString().trim();
                if (!IPV4.matcher(ip).matches()) { askSpeaker("\"" + ip + "\" không phải địa chỉ IP (ví dụ YOUR_SPEAKER_IP)."); return; }
                prefs.edit().putString("speaker", ip).remove("speaker_id").apply();
                open();
            })
            .setNegativeButton("Huỷ", null)
            .show();
    }

    /**
     * Android tells a WebView of an app in the background that it is hidden: the YouTube player and the page's timers
     * then stop. While music plays on the phone the WebView is told it is still visible.
     */
    class KeepVisibleWebView extends WebView {
        KeepVisibleWebView(Context context) { super(context); }

        @Override
        protected void onWindowVisibilityChanged(int visibility) {
            super.onWindowVisibilityChanged(phonePlaying && visibility != View.VISIBLE ? View.VISIBLE : visibility);
        }

        @Override
        protected void onVisibilityChanged(View changedView, int visibility) {
            super.onVisibilityChanged(changedView, phonePlaying && visibility != View.VISIBLE && changedView != this ? View.VISIBLE : visibility);
        }
    }

    // notification buttons -> the page (window.R1AppControl in app.js)
    static void control(String what) {
        MainActivity a = current;
        if (a == null || what == null || !what.matches("[a-z]+")) return;
        a.runOnUiThread(() -> a.web.evaluateJavascript("window.R1AppControl && window.R1AppControl('" + what + "')", null));
    }

    // ---- picture in picture: leaving the app while a video plays on the phone shrinks it to a small window,
    // where it goes on playing (YouTube's player stops when it is not on screen at all).
    boolean phoneVideo;

    @Override
    protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (phoneVideo && Build.VERSION.SDK_INT >= 26) {
            try {
                enterPictureInPictureMode(new PictureInPictureParams.Builder().setAspectRatio(new Rational(16, 9)).build());
            } catch (Exception e) { /* the phone does not allow it */ }
        }
    }

    @Override
    public void onPictureInPictureModeChanged(boolean pip, Configuration config) {
        super.onPictureInPictureModeChanged(pip, config);
        // only the video fills the small window (window.R1AppPip in app.js)
        web.evaluateJavascript("window.R1AppPip && window.R1AppPip(" + (pip || pageFull) + ")", null);
        if (!pip) followTurn();
    }

    // ---- update from the speaker: http://<loa>:8090/app-version.json says which version the speaker has
    int myVersion() {
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            return info.versionCode;
        } catch (Exception e) { return 0; }
    }

    void checkUpdate(boolean tell) {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL("http://" + speaker() + ":" + Flavor.PORT + "/app-version.json").openConnection();
                c.setConnectTimeout(5000);
                c.setReadTimeout(10000);
                c.setUseCaches(false);
                StringBuilder sb = new StringBuilder();
                try (InputStream in = c.getInputStream()) {
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0) sb.append(new String(buf, 0, n, "UTF-8"));
                }
                JSONObject v = new JSONObject(sb.toString());
                int code = v.getInt("versionCode");
                String name = v.optString("versionName", String.valueOf(code));
                if (code <= myVersion()) {
                    if (tell) runOnUiThread(() -> Toast.makeText(this, "App đã là bản mới nhất", Toast.LENGTH_SHORT).show());
                    return;
                }
                if (!tell && prefs.getInt("skipVersion", 0) == code) return;
                runOnUiThread(() -> new AlertDialog.Builder(this)
                    .setTitle("Có bản mới " + name)
                    .setMessage("Cập nhật QZPLAY ngay? App tải bản mới từ loa và cài đè, giữ nguyên cài đặt.")
                    .setPositiveButton("Cập nhật", (d, w) -> downloadAndInstall())
                    .setNegativeButton("Để sau", (d, w) -> prefs.edit().putInt("skipVersion", code).apply())
                    .show());
            } catch (Exception e) {
                if (tell) runOnUiThread(() -> Toast.makeText(this, "Không kiểm tra được bản mới trên " + Flavor.TARGET, Toast.LENGTH_SHORT).show());
            }
        }).start();
    }

    void downloadAndInstall() {
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            Toast.makeText(this, "Cho phép QZPLAY cài ứng dụng, rồi quay lại bấm Cập nhật", Toast.LENGTH_LONG).show();
            prefs.edit().putBoolean("updateAfterAllow", true).apply();
            startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            return;
        }
        Toast.makeText(this, "Đang tải bản mới…", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                PackageInstaller installer = getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(getPackageName());
                int id = installer.createSession(params);
                try (PackageInstaller.Session session = installer.openSession(id)) {
                    HttpURLConnection c = (HttpURLConnection) new URL("http://" + speaker() + ":" + Flavor.PORT + "/" + Flavor.APK).openConnection();
                    c.setConnectTimeout(5000);
                    c.setReadTimeout(30000);
                    c.setUseCaches(false);
                    try (InputStream in = c.getInputStream(); OutputStream out = session.openWrite("app.apk", 0, -1)) {
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        session.fsync(out);
                    }
                    Intent done = new Intent(this, MainActivity.class).setAction("com.example.qzplay.r1playmusic.INSTALLED");
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    session.commit(PendingIntent.getActivity(this, 7, done, flags).getIntentSender());
                }
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(this, "Không cập nhật được: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (!"com.example.qzplay.r1playmusic.INSTALLED".equals(intent.getAction())) return;
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirm != null) startActivity(confirm); // Android asks the user to confirm the update
        } else if (status != PackageInstaller.STATUS_SUCCESS) {
            String why = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
            Toast.makeText(this, "Cập nhật không xong" + (why == null ? "" : ": " + why), Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        // back from "allow installing apps": go on with the update
        if (prefs.getBoolean("updateAfterAllow", false) && (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls())) {
            prefs.edit().putBoolean("updateAfterAllow", false).apply();
            downloadAndInstall();
        }
    }

    class Bridge {
        @JavascriptInterface
        public void checkUpdate() { runOnUiThread(() -> MainActivity.this.checkUpdate(true)); }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }

        // the shape of the video on the phone (the page knows it): which way full screen turns
        @JavascriptInterface
        public void videoShape(boolean vertical) {
            runOnUiThread(() -> {
                verticalVideo = vertical;
                if (fullscreen != null) { setRequestedOrientation(shapeOrientation()); fsBox.apply(false); }
            });
        }

        // the page reports music on the phone: the background service keeps it going
        @JavascriptInterface
        public void nowPlaying(boolean playing, boolean active, String title) {
            runOnUiThread(() -> {
                phonePlaying = active;
                phoneVideo = active;
                followTurn();
                if (active) {
                    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED
                        && !prefs.getBoolean("askedNotify", false)) {
                        prefs.edit().putBoolean("askedNotify", true).apply();
                        requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 1);
                    }
                    PlaybackService.update(MainActivity.this, playing, title);
                } else {
                    PlaybackService.stop(MainActivity.this);
                }
            });
        }

        @JavascriptInterface
        public void askSpeaker() { runOnUiThread(() -> MainActivity.this.askSpeaker("Loa và điện thoại phải cùng mạng Wi-Fi.")); }

        // the share button: Android's own share sheet, YouTube links only
        @JavascriptInterface
        public void share(String url, String title) {
            if (url == null || !url.matches("https://youtu\\.be/[A-Za-z0-9_-]{11}")) return;
            runOnUiThread(() -> {
                try {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, url);
                    if (title != null && !title.isEmpty()) send.putExtra(Intent.EXTRA_SUBJECT, title);
                    startActivity(Intent.createChooser(send, null));
                } catch (Exception e) { /* nothing to share with */ }
            });
        }

        @JavascriptInterface
        public boolean paired() { return MainActivity.this.paired(); }

        @JavascriptInterface
        public void pair() { if (FOLLOW && PAGE_HOST.equals(pageHost)) pairRemote(); }

        @JavascriptInterface
        public void remote() { if (paired()) runOnUiThread(MainActivity.this::openRemote); }

        @JavascriptInterface
        public void lan() { runOnUiThread(() -> { hubTried = false; open(); }); }

        @JavascriptInterface
        public void speakerMode(boolean on) { speakerMode = on; }

        // the speakers R1 Hub knows at home (JSON text), "" when not at home
        @JavascriptInterface
        public String speakers() {
            if (!FOLLOW) return "";
            try { return httpText(HUB, null, null); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public void useSpeaker(String ip, String id) {
            if (!FOLLOW || ip == null || !IPV4.matcher(ip).matches()) return;
            prefs.edit().putString("speaker", ip).putString("speaker_id", id == null ? "" : id).apply();
            runOnUiThread(() -> { hubTried = false; open(); });
        }

        // one id per install (kept on the phone), shown on the server's admin page
        @JavascriptInterface
        public String deviceId() {
            String id = prefs.getString("device_id", "");
            if (id.isEmpty()) { id = java.util.UUID.randomUUID().toString(); prefs.edit().putString("device_id", id).apply(); }
            return id;
        }

        @JavascriptInterface
        public String deviceName() { return (Build.MANUFACTURER + " " + Build.MODEL).trim(); }

        // the remote page stores the token it got when a speaker was added
        @JavascriptInterface
        public void saveToken(String token) {
            if (REMOTE_HOST.equals(pageHost) && token != null && token.matches("[A-Za-z0-9_-]{20,80}"))
                prefs.edit().putString("remote_token", token).apply();
        }

        // add-speaker page: speakers with AI BOX in this Wi-Fi -> window.R1AppFound([...])
        @JavascriptInterface
        public void findAibox() {
            if (!FOLLOW || !REMOTE_HOST.equals(pageHost)) return;
            new Thread(() -> {
                String list = "[]";
                try { list = Installer.find().toString(); } catch (Exception e) { /* no Wi-Fi */ }
                toPage("R1AppFound", list);
            }).start();
        }

        @JavascriptInterface
        public void installSpeaker(String ip, String key) {
            if (FOLLOW && REMOTE_HOST.equals(pageHost) && ip != null && IPV4.matcher(ip).matches() && key != null && key.matches("[0-9]{8}"))
                MainActivity.this.installSpeaker(ip, key);
        }

        // only the remote page (R1 Hub) gets the token
        @JavascriptInterface
        public String remoteToken() { return REMOTE_HOST.equals(pageHost) ? prefs.getString("remote_token", "") : ""; }
    }

    class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!PAGE_HOST.equals(url.getHost())) return null;
            if (!"GET".equals(request.getMethod())) return text(405, "Chỉ nhận GET");
            HttpURLConnection c = null;
            final String via = speaker(); // the address this request goes to
            try {
                String path = url.getEncodedPath() == null ? "/" : url.getEncodedPath();
                String query = url.getEncodedQuery();
                // the start page itself: index.html of the speaker (the app's own ?app=1&loa= stay in the address bar)
                URL target = new URL("http://" + via + ":" + Flavor.PORT + path + (query != null && !path.equals("/") ? "?" + query : ""));
                c = (HttpURLConnection) target.openConnection();
                c.setConnectTimeout(5000);
                c.setReadTimeout(30000);
                c.setUseCaches(false);
                int status = c.getResponseCode();
                String type = c.getContentType() == null ? guess(path) : c.getContentType();
                String mime = type.split(";")[0].trim();
                String charset = type.toLowerCase().contains("charset=") ? type.substring(type.toLowerCase().indexOf("charset=") + 8).trim() : "utf-8";
                InputStream body = status >= 400 ? c.getErrorStream() : c.getInputStream();
                if (body == null) body = new ByteArrayInputStream(new byte[0]);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-store");
                String reason = c.getResponseMessage() == null || c.getResponseMessage().isEmpty() ? "OK" : c.getResponseMessage();
                return new WebResourceResponse(mime, charset, status, reason, headers, body);
            } catch (Exception e) {
                if (c != null) c.disconnect();
                // a failure of an older address does not count once R1 Hub has given a new one
                if (request.isForMainFrame() && via.equals(speaker())) {
                    Runnable ask = () -> {
                        if (FOLLOW) { // not at home (or no speaker yet): the speakers of this phone through R1 Hub
                            openRemote();
                        } else askSpeaker("Không mở được trang trên " + Flavor.TARGET + " " + speaker() + ". Kiểm tra " + Flavor.TARGET + " đang chạy và điện thoại vào được mạng nhà, hoặc sửa địa chỉ.");
                    };
                    // full edition: the speaker may have a new IP; ask R1 Hub first, then the user
                    if (FOLLOW && !hubTried) { hubTried = true; findSpeaker(() -> { if (via.equals(speaker())) runOnUiThread(ask); }); }
                    else runOnUiThread(ask);
                }
                return text(502, "Không kết nối được loa");
            }
        }

        @Override
        public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
            pageHost = Uri.parse(url).getHost() == null ? "" : Uri.parse(url).getHost();
            speakerMode = false; // the new page says again
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (PAGE_HOST.equals(url.getHost())) return false;
            if (FOLLOW && REMOTE_HOST.equals(url.getHost()) && "https".equals(url.getScheme())) return false;
            // other pages (AI BOX settings on :8081, YouTube links) open in the phone's browser
            try { startActivity(new Intent(Intent.ACTION_VIEW, url)); } catch (Exception e) { /* no browser */ }
            return true;
        }
    }

    static String guess(String path) {
        if (path.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".json")) return "application/json; charset=utf-8";
        if (path.endsWith(".sh")) return "application/json; charset=utf-8";
        return "text/html; charset=utf-8";
    }

    static WebResourceResponse text(int status, String message) {
        Map<String, String> headers = new HashMap<>();
        return new WebResourceResponse("text/plain", "utf-8", status, "Error", headers,
            new ByteArrayInputStream(message.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }

    // ---- full-screen video (the YouTube player's full-screen button), edge to edge like the YouTube app:
    // landscape, no status or navigation bar, also under the camera cut-out. Pinch out = fill the screen (crops the
    // edges of a 16:9 video on a longer screen), pinch in = whole picture again. The choice is kept.
    FullscreenBox fsBox, webBox;

    // ---- turning the phone, like the YouTube app. Auto-rotate on: on its side = the video fills the screen, upright =
    // back to the page. Auto-rotate off: YouTube's full-screen button turns the screen to the video's own shape.
    // Tablets are used on their side all the time, so there only the button makes it full screen.
    boolean pageFull, leftFull; // leftFull: closed by the user while on its side; stays closed until the phone is upright again
    boolean verticalVideo;
    Turn turn;

    boolean isPhone() { return getResources().getConfiguration().smallestScreenWidthDp < 600; }
    boolean autoRotate() { return android.provider.Settings.System.getInt(getContentResolver(), android.provider.Settings.System.ACCELEROMETER_ROTATION, 0) == 1; }

    void followTurn() {
        if (Build.VERSION.SDK_INT >= 24 && isInPictureInPictureMode()) return;
        boolean side = getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        if (!side) leftFull = false;
        setPageFull(side && isPhone() && phoneVideo && fullscreen == null && !leftFull);
    }

    void setPageFull(boolean on) {
        if (pageFull == on) return;
        pageFull = on;
        systemBars(!on && fullscreen == null);
        web.evaluateJavascript("window.R1AppPip && window.R1AppPip(" + on + ")", null);
        webBox.apply(false);
    }

    int shapeOrientation() { return verticalVideo ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE; }

    /** How the phone is held, while full screen (or just after it) holds the screen in one direction. */
    class Turn extends android.view.OrientationEventListener {
        boolean wasSide, waitUpright;

        Turn() { super(MainActivity.this); }

        @Override
        public void onOrientationChanged(int deg) {
            if (deg == ORIENTATION_UNKNOWN) return;
            boolean upright = deg < 25 || deg > 335, side = (deg > 65 && deg < 115) || (deg > 245 && deg < 295);
            if (fullscreen != null) {
                if (verticalVideo || !autoRotate()) return;
                if (side) wasSide = true;
                else if (upright && wasSide) new Chrome().onHideCustomView(); // turned back: leave full screen
            } else if (waitUpright && (upright || !autoRotate())) {
                waitUpright = false;
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                disable();
            }
        }
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        followTurn();
    }

    class FullscreenBox extends FrameLayout {
        final ScaleGestureDetector pinch;
        float gesture = 1f;
        final boolean page; // true: the box around the page itself, at work only while the page shows just the video

        boolean active() { return !page || pageFull; }

        FullscreenBox(Context context, boolean page) {
            super(context);
            this.page = page;
            setBackgroundColor(Color.BLACK);
            pinch = new ScaleGestureDetector(context, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
                @Override public boolean onScaleBegin(ScaleGestureDetector d) { gesture = 1f; return true; }
                @Override public boolean onScale(ScaleGestureDetector d) { gesture *= d.getScaleFactor(); return true; }
                @Override public void onScaleEnd(ScaleGestureDetector d) {
                    if (gesture > 1.08f) setFill(true);
                    else if (gesture < 0.92f) setFill(false);
                }
            });
        }

        @Override
        public boolean dispatchTouchEvent(MotionEvent e) {
            if (!active()) return super.dispatchTouchEvent(e);
            pinch.onTouchEvent(e);
            // two fingers: the pinch, not a tap on the player's controls
            if (e.getPointerCount() > 1 || pinch.isInProgress()) return true;
            return super.dispatchTouchEvent(e);
        }

        @Override
        protected void onSizeChanged(int w, int h, int ow, int oh) {
            super.onSizeChanged(w, h, ow, oh);
            apply(false);
        }

        void setFill(boolean fill) {
            prefs.edit().putBoolean("fill", fill).apply();
            apply(true);
        }

        void apply(boolean tell) {
            if (getChildCount() == 0 || getWidth() == 0 || getHeight() == 0) return;
            boolean fill = active() && prefs.getBoolean("fill", false);
            float screen = (float) getWidth() / getHeight();
            float video = verticalVideo ? 9f / 16f : 16f / 9f;
            float scale = fill ? Math.min(2f, Math.max(screen / video, video / screen)) : 1f;
            View child = getChildAt(0);
            child.animate().scaleX(scale).scaleY(scale).setDuration(180).start();
            if (tell) Toast.makeText(MainActivity.this, fill ? "Phóng kín màn hình" : "Vừa khung", Toast.LENGTH_SHORT).show();
        }
    }

    void systemBars(boolean show) {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = show ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT
                : (Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES);
            w.setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(show);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                if (show) c.show(WindowInsets.Type.systemBars());
                else {
                    c.hide(WindowInsets.Type.systemBars());
                    c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                }
            }
        } else {
            w.getDecorView().setSystemUiVisibility(show ? View.SYSTEM_UI_FLAG_VISIBLE
                : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                  | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
        if (show) w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    class Chrome extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            if (fullscreen != null) { callback.onCustomViewHidden(); return; }
            fullscreen = view;
            fullscreenDone = callback;
            setPageFull(false);
            fsBox = new FullscreenBox(MainActivity.this, false);
            fsBox.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            root.addView(fsBox, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            web.setVisibility(View.GONE);
            // the screen turns to the video's shape, also with rotation locked
            setRequestedOrientation(shapeOrientation());
            turn.wasSide = turn.waitUpright = false;
            if (isPhone() && turn.canDetectOrientation()) turn.enable();
            systemBars(false);
            if (!prefs.getBoolean("toldPinch", false)) {
                prefs.edit().putBoolean("toldPinch", true).apply();
                Toast.makeText(MainActivity.this, "Chụm hai ngón ra để phóng kín màn hình", Toast.LENGTH_LONG).show();
            }
        }

        @Override
        public void onHideCustomView() {
            if (fullscreen == null) return;
            fsBox.removeAllViews();
            root.removeView(fsBox);
            fsBox = null;
            fullscreen = null;
            web.setVisibility(View.VISIBLE);
            systemBars(true);
            if (isPhone() && autoRotate() && turn.canDetectOrientation()) {
                // closed while still held on its side: upright page now, the sensor counts again once the phone is upright
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
                turn.waitUpright = true;
            } else {
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                turn.disable();
            }
            if (fullscreenDone != null) fullscreenDone.onCustomViewHidden();
            fullscreenDone = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (fullscreen != null) { new Chrome().onHideCustomView(); return; }
        if (pageFull) { leftFull = true; setPageFull(false); return; }
        if (web.canGoBack()) { web.goBack(); return; }
        // keep the music: back leaves the app in the background instead of closing the page
        moveTaskToBack(true);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    // The page keeps running in the background (music on the phone goes on); onPause is not passed to the WebView.
    @Override
    protected void onDestroy() {
        PlaybackService.stop(this);
        turn.disable();
        if (current == this) current = null;
        web.destroy();
        super.onDestroy();
    }
}
