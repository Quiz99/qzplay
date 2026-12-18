# QZPLAY Karaoke

Mic điện thoại → UDP cổng 8110 → app trên loa → AudioTrack/OpenSL ES, trộn chung với nhạc loa đang phát.

Chi tiết cài đặt, độ trễ, giới hạn và cảnh báo: xem `docs/08-karaoke.md` ở thư mục gốc repo.

Tóm tắt lệnh:

```sh
python build_apk.py          # dist/R1Karaoke.apk (điện thoại)
sh build_lib.sh              # lib/armeabi-v7a/libfast.so (NDK r27c, NDK_ROOT)
python build_apk.py loa      # dist/R1Karaoke-loa.apk (loa)
```

Trên loa: `am startservice -n com.example.qzplay.r1karaoke/.SpeakerService` (tự tắt sau 10 phút không nhận gói).
