# 8. Karaoke

Chế độ karaoke đưa **mic điện thoại** sang **loa** qua mạng LAN, loa phát trộn giọng với nhạc đang phát. Một APK cho cả hai phía (điện thoại và loa), chọn chế độ khi build.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Thay ở đâu | Lấy ở đâu |
|---|---|---|---|
| `192.168.1.60` | IP LAN của loa | `karaoke/src/.../MicActivity.java` (giá trị mặc định ô IP, thay `YOUR_SPEAKER_IP`); dòng lệnh `adb connect`, `do_mang.py` | [docs/02](02-yeu-cau.md) |
| `myuser@192.168.1.50` | tài khoản SSH và IP máy chủ dùng để biên dịch `libfast.so` (tuỳ chọn) | biến môi trường `QZPLAY_SSH` (thay `YOUR_SSH_USER@YOUR_SERVER_IP` trong `build_lib.sh`) | `whoami` trên máy chủ |
| `/opt/android-ndk-r27c` | thư mục cài Android NDK r27c | biến môi trường `NDK_ROOT` | tải từ trang Android NDK chính thức |

## Cách hoạt động (tóm tắt)

Ảnh minh hoạ (**dữ liệu giả**): luồng xử lý giọng trên điện thoại và so sánh các cách kết nối.

![Luồng xử lý giọng karaoke](images/karaoke-luong.png)

*Luồng xử lý giọng karaoke (minh hoạ).*

![So sánh các cách kết nối](images/so-sanh-ket-noi.png)

*So sánh các cách kết nối (minh hoạ).*


- Điện thoại thu mic → chuỗi xử lý giọng (`VoiceChain`: noise gate, lọc cao, EQ 3 dải, compressor, echo/reverb nhẹ) → gửi UDP tới **cổng 8110** của loa.
- Loa (`SpeakerService`) nhận gói, điều chỉnh bộ đệm tự động, trộn với nhạc. Có chống hú (dịch tần nhẹ và lọc khấc tự động) và tự hạ nhạc khi đang hát.
- Đổi tông nhạc (−6 đến +6 nửa cung) đi qua R1 Link và hub bằng ffmpeg (cần `rubberband`; image hub dùng Debian slim có sẵn).
- Loa tự tắt dịch vụ sau **10 phút** không nhận gói.

## Yêu cầu

- Điện thoại và loa cùng mạng; **Wi-Fi 5 GHz** được khuyến nghị mạnh (rung và mất gói ít hơn).
- R1 Link trên loa đã được cài ([docs/04](04-cai-loa.md)).
- NDK để build thư viện native (chỉ cho phần loa).

## Build

```sh
cd karaoke
python build_apk.py          # -> dist/R1Karaoke.apk (cài trên điện thoại)
sh build_lib.sh              # biên dịch jni/fast.c -> lib/armeabi-v7a/libfast.so (cần NDK r27c)
python build_apk.py loa      # -> dist/R1Karaoke-loa.apk (cài trên loa, có kèm libfast.so)
```

`build_lib.sh` đọc `NDK_ROOT` (thư mục cài NDK r27c). Nếu biên dịch trên máy khác, đặt `QZPLAY_SSH=myuser@192.168.1.50` để script `ssh`/`scp` mã nguồn sang máy đó, biên dịch và kéo `.so` về. Thư viện `.so` không có trong repo; bạn tự build.

```sh
export NDK_ROOT=/opt/android-ndk-r27c
export QZPLAY_SSH=myuser@192.168.1.50
sh build_lib.sh
```

**Kiểm tra bước này đã đúng:**

```sh
ls -l lib/armeabi-v7a/libfast.so dist/R1Karaoke.apk dist/R1Karaoke-loa.apk
```

Mong đợi: ba file tồn tại. Nếu thiếu `libfast.so`, bước `build_lib.sh` lỗi; xem thông báo trên màn hình (thường là sai `NDK_ROOT` hoặc không SSH được).

Bản loa dùng thư viện 32 bit (`armeabi-v7a`), nên **không cài bản loa lên điện thoại 64 bit**; bản điện thoại thì cài bình thường.

## Cài

```sh
adb install -r karaoke/dist/R1Karaoke.apk                 # điện thoại
adb connect 192.168.1.60:5555
adb install -r karaoke/dist/R1Karaoke-loa.apk             # loa
adb shell am startservice -n com.example.qzplay.r1karaoke/.SpeakerService
```

**Kiểm tra bước này đã đúng:**
- Mỗi lệnh `adb install` in `Success`.
- `adb shell pm path com.example.qzplay.r1karaoke` trả về một dòng `package:` trên loa.
- Lệnh `am startservice` không báo lỗi `Error`.

Gỡ trên loa: `adb shell pm uninstall com.example.qzplay.r1karaoke`.

## Đo độ trễ (tuỳ chọn)

`karaoke/do_mang.py` giả lập điện thoại gửi luồng im lặng tới loa và in số đo do loa báo về:

```sh
python3 do_mang.py 192.168.1.60 <đệm-ms> <giây>
```

Ví dụ: `python3 do_mang.py 192.168.1.60 40 10` (đệm 40 ms, đo 10 giây).

**Kiểm tra bước này đã đúng:** script in các số đo độ trễ và không báo `connection refused`. Nếu báo lỗi kết nối, kiểm tra loa đã bật `SpeakerService` (bước `am startservice`).

## Cảnh báo quan trọng

- **Không** khởi động lại dịch vụ `media` trên loa (`ctl.restart media`) khi đang dùng: việc này tắt cổng 8080 và trang 8090 cho tới khi hệ thống tự lên lại (đã gặp khi thử nghiệm).
- Chỉnh `audio_hal.period_size` qua `setprop` là thay đổi hệ thống âm thanh. Chỉ làm khi hiểu rõ và có cách khôi phục.
- Đừng để mic điện thoại gần loa khi chưa bật chống hú: sẽ có tiếng hú.

## Giới hạn đã biết

- Độ trễ đo được ở mức khoảng vài chục mili-giây trong điều kiện tốt, nhưng phụ thuộc Wi-Fi và máy.
- Huýt sáo (sóng sin thuần) có thể bị coi là tiếng hú.
- Tính năng chưa được nghe thử đầy đủ bằng tai trên mọi phòng và thiết bị; kiểm tra trước khi dùng cho buổi diễn.
- Chỉ hỗ trợ loa Phicomm R1 có AI BOX.
