package com.example.qzplay.r1playmusic;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Keeps the app alive while YouTube plays on the phone in the background: a foreground "media playback" service
 * with a notification (pause / play / next), a partial wake lock and a Wi-Fi lock. The music itself still plays
 * in the WebView of MainActivity; the notification buttons are passed to it.
 */
public class PlaybackService extends Service {
    static final String CHANNEL = "playback";
    static final String ACTION_UPDATE = "update";
    static final String ACTION_CONTROL = "control";
    static final int ID = 1;

    PowerManager.WakeLock wake;
    WifiManager.WifiLock wifi;

    static void update(Context context, boolean playing, String title) {
        Intent i = new Intent(context, PlaybackService.class).setAction(ACTION_UPDATE)
            .putExtra("playing", playing).putExtra("title", title);
        if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(i);
        else context.startService(i);
    }

    static void stop(Context context) {
        context.stopService(new Intent(context, PlaybackService.class));
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_CONTROL.equals(intent.getAction())) {
            MainActivity.control(intent.getStringExtra("do"));
            return START_NOT_STICKY;
        }
        boolean playing = intent != null && intent.getBooleanExtra("playing", false);
        String title = intent == null ? null : intent.getStringExtra("title");
        Notification n = build(playing, title == null || title.isEmpty() ? "YouTube" : title);
        if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(ID, n);
        locks(playing);
        return START_NOT_STICKY;
    }

    void locks(boolean on) {
        if (wake == null) {
            wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "r1playmusic:play");
            wake.setReferenceCounted(false);
            wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE))
                .createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "r1playmusic:play");
            wifi.setReferenceCounted(false);
        }
        if (on) { wake.acquire(6 * 60 * 60 * 1000L); wifi.acquire(); }
        else { if (wake.isHeld()) wake.release(); if (wifi.isHeld()) wifi.release(); }
    }

    PendingIntent action(String what, int code) {
        Intent i = new Intent(this, PlaybackService.class).setAction(ACTION_CONTROL).putExtra("do", what);
        return PendingIntent.getService(this, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    Notification build(boolean playing, String title) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            if (nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Đang phát nhạc", NotificationManager.IMPORTANCE_LOW);
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
            b = new Notification.Builder(this, CHANNEL);
        } else {
            b = new Notification.Builder(this);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0,
            new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        b.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(title)
            .setContentText(playing ? "Đang phát trên điện thoại" : "Tạm dừng")
            .setContentIntent(open)
            .setOngoing(playing)
            .setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(new Notification.Action.Builder(
                playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                playing ? "Tạm dừng" : "Phát", action(playing ? "pause" : "resume", 1)).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_next, "Bài kế", action("next", 2)).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel, "Dừng", action("stop", 3)).build());
        b.setStyle(new Notification.MediaStyle().setShowActionsInCompactView(0, 1));
        return b.build();
    }

    @Override
    public void onDestroy() {
        locks(false);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
