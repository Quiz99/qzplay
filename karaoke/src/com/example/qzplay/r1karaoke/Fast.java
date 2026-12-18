package com.example.qzplay.r1karaoke;

/** Đường phát trễ thấp trên loa (jni/fast.c). Chỉ có trong bản APK của loa. */
final class Fast {
    static { System.loadLibrary("fast"); }
    static native boolean open(int frames);
    static native void push(short[] pcm, int n);
    static native void reserve(int frames);
    static native void stats(int[] v);      // đang đệm, số lần hụt, số mẫu đã rút, cỡ lượt
    static native void close();
}
