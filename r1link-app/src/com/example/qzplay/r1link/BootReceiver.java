package com.example.qzplay.r1link;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Khởi động lại dịch vụ khi loa bật, khi đổi mạng, và theo hẹn giờ (KICK). */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        ctx.startService(new Intent(ctx, LinkService.class));
    }
}
