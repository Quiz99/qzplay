# 5. Build app Android

Repo có ba app Android, **không dùng Gradle**. Mỗi app có `build_apk.py` chạy chuỗi: `aapt2 → javac → d8 → zipalign → apksigner`.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Thay ở file nào | Lấy ở đâu |
|---|---|---|---|
| `r1.example.com` | tên miền HTTPS của hub | `android/src/com/example/qzplay/r1playmusic/Installer.java`, `MainActivity.java`; `r1link-app/src/.../Ota.java`, `Player.java` (thay `YOUR_DOMAIN`) | [docs/13](13-truy-cap-tu-xa.md) |
| `r1loa.example.com` | tên miền trang 8090 của loa (tuỳ chọn) | `android/build_apk.py` (`page_host`, cờ mặc định), `MainActivity.java` (thay `YOUR_LOA_DOMAIN`) | tên miền của bạn; có thể bỏ |
| `r1user.example.com` | tên miền bản QZPLAY Lite (tuỳ chọn) | `android/build_apk.py` (cờ `user`, `YOUR_USER_DOMAIN`) | tên miền của bạn |
| `192.168.1.50` | IP LAN máy chủ hub | `android/build_apk.py`, `MainActivity.java` (`HUB`) | [docs/02](02-yeu-cau.md) |
| `192.168.1.60` | IP LAN loa | `android/build_apk.py` (`host` của bản `loa`), `karaoke/.../MicActivity.java` | [docs/02](02-yeu-cau.md) |

Mọi chỗ `YOUR_...` trong mã đều liệt kê trong [docs/11](11-tham-so-hoa.md). Trong docs này, các ví dụ dùng giá trị mẫu; bạn thay trực tiếp trong mã trước khi build.

## Yêu cầu

1. **JDK 17** (`javac` và `keytool` có trong PATH).
2. **Android SDK** với:
   - build-tools `34.0.0` (có `aapt2`, `d8`, `zipalign`, `apksigner`, `core-lambda-stubs.jar`)
   - platform `android-34` (`android.jar`)
3. Đặt SDK ở `%LOCALAPPDATA%\Android\Sdk` (Windows) hoặc biến `ANDROID_HOME`.

**Kiểm tra bước này đã đúng:**

```sh
export ANDROID_HOME=$HOME/Android/Sdk          # Linux/macOS; Windows dùng đường dẫn tương ứng
ls "$ANDROID_HOME/build-tools/34.0.0" | grep -E 'aapt2|d8|zipalign|apksigner'
ls "$ANDROID_HOME/platforms/android-34/android.jar"
javac -version
```

Mong đợi: có đủ bốn tên công cụ (`aapt2`, `d8`, `zipalign`, `apksigner`); file `android.jar` tồn tại; `javac -version` in `javac 17.x`.

## Khoá ký (keystore): tự tạo, KHÔNG chia sẻ

Lần đầu chạy `android/build_apk.py`, script tự tạo:
- `android/keystore/r1.jks` (khoá RSA 2048, alias `r1`, hạn 10 000 ngày)
- `android/keystore/pass.txt` (mật khẩu ngẫu nhiên)

Hai file này nằm trong `.gitignore`. **Mất khoá = không cập nhật được app đã cài** trên máy khác. Sao lưu an toàn ngoài repo. Chi tiết: [docs/14, mục 9](14-khoa-api.md).

Muốn tự tạo khoá bằng tay:

```sh
keytool -genkeypair -keystore android/keystore/r1.jks -alias r1 -keyalg RSA -keysize 2048 -validity 10000
```

`r1link-app/build_apk.py` dùng chung `android/keystore/r1.jks`, nên **chạy `android/build_apk.py` trước**.

## Build

```sh
cd android
python build_apk.py          # PlayMusicR1.apk (bản đầy đủ: điều khiển loa)
python build_apk.py user     # PlayMusicUser.apk (bản chỉ điện thoại)

cd ../r1link-app
python build_apk.py          # R1Link.apk
```

Script tự chạy `apksigner verify` khi xong.

**Kiểm tra bước này đã đúng:**

```sh
ls -l android/dist/PlayMusicR1.apk r1link-app/dist/R1Link.apk
apksigner verify --print-certs android/dist/PlayMusicR1.apk | head -3
```

Mong đợi: hai file APK tồn tại và có dung lượng lớn hơn 0; `apksigner verify` không báo lỗi và in dòng `Signer #1 certificate DN: ...`.

## Đổi địa chỉ trước khi build

Các địa chỉ nằm trong mã. Quan trọng nhất:
- `android/build_apk.py`: `FLAVOR` (`page_host`, `host`, `port`). Thay `YOUR_LOA_DOMAIN`, `YOUR_SPEAKER_IP`, `YOUR_USER_DOMAIN`, `YOUR_SERVER_IP`. Ví dụ bản `loa`: `host="192.168.1.60"`, `port=8090`.
- `android/src/.../MainActivity.java`, `Installer.java`: hằng số `HUB`, `REMOTE_HOST`, `REMOTE`. Ví dụ: `REMOTE_HOST = "r1.example.com"`.
- `r1link-app/src/.../LinkService.java`, `Ota.java`, `Player.java`: `DEFAULT_REMOTE`, `BASE`, `PREFIX`. Ví dụ: `DEFAULT_REMOTE = "wss://r1mqtt.example.com/"`.

Tìm mọi chỗ còn placeholder (chạy ở thư mục gốc repo):

```sh
grep -rn "YOUR_" --include=*.java --include=*.py --include=*.sh --include=*.js .
```

Mong đợi: sau khi bạn đã thay hết, lệnh không in dòng nào. Nếu còn dòng, đó là chỗ chưa thay.

## Đổi package name (khuyến nghị khi chia sẻ công khai)

`com.example.qzplay.*` là tên gói mẫu trong repo (không phải tên miền thật của ai). Nếu bạn phát hành app dưới tên riêng, hãy đổi `com.example.qzplay` sang tên miền ngược của bạn (ví dụ `com.tenban.qzplay`). Các chỗ phải đổi:

- `android/AndroidManifest.xml`, `r1link-app/AndroidManifest.xml`, `karaoke/AndroidManifest.xml` (thuộc tính `package`, và action `com.example.qzplay.r1link.KICK`);
- thư mục nguồn `android/src/com/example/qzplay/`, `r1link-app/src/com/example/qzplay/`, `karaoke/src/com/example/qzplay/` (đổi tên theo package, ví dụ `git mv`);
- các chuỗi `com.example.qzplay.` trong `.java`, `android/build_apk.py`, `karaoke/build_apk.py` (gồm đoạn thay package khi chép `Ws.java`);
- tên hàm JNI trong `karaoke/jni/fast.c` (`Java_com_example_qzplay_r1karaoke_...`, dấu chấm đổi thành `_`);
- `setup/install.sh`, `hub/www/cai.html` (`pm path`, `am startservice`, `dumpsys package`);
- `docs/04`, `docs/08` và các lệnh `adb` trong tài liệu.

Lưu ý: đổi package làm app mới không cập nhật được bản cũ đã cài; loa cũng phải cài lại.

**Kiểm tra bước này đã đúng:** `grep -rn "com.example.qzplay" . --exclude-dir=.git | wc -l` cho ra số khác 0 trước khi đổi, và `0` sau khi đổi (trừ khi bạn cố ý giữ). Chạy `grep -rn "com/example/qzplay\|com_example_qzplay" . --exclude-dir=.git` để bắt cả đường dẫn thư mục và tên hàm JNI.

## Cài lên điện thoại

```sh
adb install -r android/dist/PlayMusicR1.apk
```

Hoặc chép file APK sang máy và mở để cài (bật "Cài ứng dụng không rõ nguồn gốc" cho trình quản lý tệp).

**Kiểm tra bước này đã đúng:** lệnh `adb install` in `Success`. Trên điện thoại, mở ứng dụng QZPLAY và thấy màn hình chính.
