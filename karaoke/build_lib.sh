#!/bin/sh
# Biên dịch jni/fast.c trên máy đã cài NDK (NDK_ROOT trỏ tới Android NDK r27c; QZPLAY_SSH là máy đã có NDK), lấy libfast.so về lib/
set -e
SRV=${QZPLAY_SSH:-YOUR_SSH_USER@YOUR_SERVER_IP}; NDK=${NDK_ROOT:-/opt/android-ndk-r27c}
scp -q jni/fast.c $SRV:/tmp/fast.c
ssh $SRV 'cd /tmp; $NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/clang --target=armv7a-linux-androideabi21 -O2 -Wall -shared -fPIC -Wl,-soname,libfast.so -o libfast.so fast.c -lOpenSLES'
scp -q $SRV:/tmp/libfast.so lib/armeabi-v7a/; ssh $SRV 'rm -f /tmp/fast.c /tmp/libfast.so'
