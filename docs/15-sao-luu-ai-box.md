# 15. Tự sao lưu AI BOX (và các gói bên thứ ba) từ loa của bạn

Trang này hướng dẫn bạn **tự lấy bản sao** của AI BOX đang chạy trên loa Phicomm R1 **của chính mình**, để cài lại khi loa bị lỗi hoặc khi reset.

> **Quan trọng:**
> - Repo QZPLAY **không kèm** file APK nào của AI BOX hay các gói khác. Đừng xin, đừng gửi APK qua chat hay diễn đàn.
> - Bản sao chỉ dùng cho **loa của chính bạn**. Đây là phần mềm của bên khác; đừng đăng lại công khai.
> - Người chưa có AI BOX: tìm ở nguồn chính thức của cộng đồng hoặc nhà phát triển. Repo không ghi link không kiểm chứng (xem [docs/12](12-ben-thu-ba.md)).

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `192.168.1.60` | IP LAN của loa | trang quản lý router (danh sách thiết bị), tên thường có chữ R1 hoặc Phicomm |
| `info.dourok.voicebot` | tên gói AI BOX (đã kiểm trong `setup/install.sh`) | không đổi |
| `/data/app/.../base.apk` | đường dẫn do lệnh `pm path` trả về | bước 3 bên dưới |
| `aibox-backup.apk` | tên file bản sao của bạn | tự đặt |
| `myuser` | tên người dùng máy tính (chỉ để ghi chú) | không cần |

## Phần nào của QZPLAY cần AI BOX?

| Cần AI BOX | Không cần AI BOX |
|---|---|
| Trang Play Media nhạc trên loa: gọi VBot ở `127.0.0.1:8081` ([speaker-page/api.sh](../speaker-page/api.sh)) | Hub (máy chủ), Mosquitto, nginx |
| R1 Link: nghe AI BOX qua `ws://127.0.0.1:8082` và `8080` (`r1link-app/.../Guard.java`, `Ota.java`) | Điều khiển loa từ điện thoại/PC qua hub, khi loa đã có R1 Link |
| Trợ lý và hỏi đáp trên loa | Cài đặt hub và ghép điện thoại |
| Phát YouTube qua DLNA trên loa (cần gói DLNA, xem bên dưới) | Phát YouTube qua hub khi máy phát TriTue đã có sẵn (cần xác nhận luồng đầy đủ) |
| Thẻ Home Assistant: cầu nối tới AI BOX (`card/r1-youtube-card.js`) | Webhook Home Assistant (không đi qua AI BOX) |

`setup/install.sh` chỉ cài AI BOX và các gói kèm khi loa **chưa có** AI BOX. Không bao giờ gỡ hay cài lại AI BOX đang chạy.

## Cách A (khuyến nghị): sao lưu bằng ADB

### Bước 0: Chuẩn bị máy tính

1. Tải **Android SDK Platform-Tools** (chứa `adb`) từ trang chính thức: `https://developer.android.com/tools/releases/platform-tools`.
2. Giải nén, mở terminal trong thư mục đó (Windows: PowerShell; Linux: terminal).
3. Máy tính phải cùng mạng Wi-Fi với loa.

**Kiểm tra bước này đã đúng:**

```sh
adb version
```

Mong đợi: dòng `Android Debug Bridge version 1.0.x ...`.

### Bước 1: Bật gỡ lỗi ADB qua mạng trên loa

Bật theo hướng dẫn của firmware AI BOX bạn đang dùng (**cần xác nhận** vị trí menu trên bản của bạn). ADB qua mạng dùng cổng `5555`, **không có mật khẩu**: chỉ bật trong mạng nhà và tắt sau khi xong.

### Bước 2: Kết nối tới loa

```sh
adb connect 192.168.1.60:5555
adb devices
```

**Kiểm tra bước này đã đúng:**
- Dòng đầu: `connected to 192.168.1.60:5555`.
- `adb devices` có dòng `192.168.1.60:5555    device`.

Nếu thấy `unauthorized`, chấp nhận hộp thoại xác nhận trên loa (nếu có), rồi chạy lại `adb devices`.

### Bước 3: Tìm đường dẫn gói AI BOX

```sh
adb shell pm path info.dourok.voicebot
```

**Kiểm tra bước này đã đúng:** kết quả có ít nhất một dòng bắt đầu bằng `package:`, ví dụ:

```
package:/data/app/info.dourok.voicebot-1/base.apk
```

Nếu có **nhiều** dòng (gói được tách), lưu tất cả đường dẫn. Khi đó phải sao lưu và cài lại đủ mọi file (xem bước 8).

### Bước 4: Kéo bản sao về máy tính

Tạo thư mục riêng cho bản sao để không lẫn với repo:

```sh
mkdir aibox-backup
cd aibox-backup
adb pull /data/app/info.dourok.voicebot-1/base.apk aibox-backup.apk
```

Thay đường dẫn bằng đường dẫn bạn đã thấy ở bước 3.

**Kiểm tra bước này đã đúng:** dòng kết quả có `1 file pulled`. Kiểm tra kích thước:

```sh
ls -l aibox-backup.apk
```

Mong đợi: file có dung lượng lớn (hàng chục MB trở lên), không phải 0 byte.

### Bước 5: Tính SHA-256 để kiểm tra bản sao

Windows (PowerShell):

```powershell
Get-FileHash .\aibox-backup.apk -Algorithm SHA256
```

Windows (cmd):

```
certutil -hashfile aibox-backup.apk SHA256
```

Linux:

```sh
sha256sum aibox-backup.apk
```

Ghi kết quả vào một file ghi chú riêng (ví dụ `SHA256.txt`), cùng ngày sao lưu và phiên bản (bước 6).

**Kiểm tra bước này đã đúng:** kéo lại một lần nữa (`adb pull` lần 2 vào thư mục khác), tính SHA-256 lại. Hai giá trị **phải giống nhau**. Nếu khác, bản sao không ổn định: sao lưu lại.

### Bước 6: Ghi phiên bản

```sh
adb shell dumpsys package info.dourok.voicebot | grep -E "versionName|versionCode"
```

Mong đợi: hai dòng có `versionName=` và `versionCode=`. Ghi vào `SHA256.txt` để biết bản sao thuộc phiên bản nào.

### Bước 7: Cất giữ bản sao

- Để bản sao **ngoài** thư mục repo QZPLAY, ví dụ `D:\Sao-luu-loa\` (Windows) hoặc `~/sao-luu-loa/` (Linux).
- Không đưa vào git, không chia sẻ, không tải lên dịch vụ đám mây công khai.

### Bước 8: Khôi phục (cài lại bản sao)

Khi cần cài lại trên đúng loa đó:

```sh
adb connect 192.168.1.60:5555
adb install -r aibox-backup.apk
```

Nếu sao lưu có nhiều file (gói tách), dùng:

```sh
adb install-multiple -r base.apk split_*.apk
```

**Kiểm tra bước này đã đúng:**
- Lệnh in `Success`.
- `adb shell pm path info.dourok.voicebot` trả về lại đường dẫn.

`install -r` giữ dữ liệu ứng dụng. Chỉ gỡ rồi cài lại khi thật sự cần, vì gỡ sẽ xoá dữ liệu.

### Bước 9: Tắt ADB qua mạng

Sau khi xong, tắt gỡ lỗi ADB qua mạng trên loa (theo firmware của bạn). Kiểm tra: `adb connect 192.168.1.60:5555` không còn kết nối được.

## Các gói bên thứ ba khác mà `install.sh` có thể cài

`setup/install.sh` (mục 2) có thể cài thêm ba gói từ hub khi loa chưa có AI BOX: **autodlna**, **unisound** và **aibox** (tên file trong mã: `autodlna.apk`, `unisound.apk`, `ai-box-plus-5-2-0.apk`). Repo **không ghi tên gói** của autodlna và unisound. Hãy tra tên gói trên loa của bạn:

```sh
adb shell pm list packages | grep -iE "dlna|unisound"
```

Mong đợi: các dòng dạng `package:<tên-gói>`. **Cần xác nhận** tên gói với firmware của bạn.

Với mỗi gói, làm lại đúng các bước 3–9 của Cách A, thay `info.dourok.voicebot` bằng tên gói vừa tìm được.

Nếu bạn dùng `setup/build_setup.py --lan`, script đọc các file gốc từ thư mục `~/Downloads/Update-PhicommR1-v5.2.0/` (khai báo `VENDOR`) và đẩy lên hub vào `/setup/lan/`. **Chỉ làm khi có file của chính bạn, chỉ trong mạng nhà.** Repo không kèm các file này.

## Cách không cần ADB: vì sao không hướng dẫn

Trang Play Media trên loa (cổng 8090) chỉ phục vụ thư mục `/sdcard/playmusic/www` (`speaker-page/build_and_install.py`, dòng `httpd ... -h {ROOT}/www`). Nó **không** phục vụ `/sdcard/` nói chung. Để lấy file qua trang này, bạn phải đặt bản sao vào thư mục web và mở nó ra cho mọi máy trong LAN. Cách đó làm lộ một APK phần mềm của bên khác trên mạng nhà, nên repo **không** hướng dẫn. Chỉ dùng ADB như trên.

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| `failed to connect` | Loa khác mạng, gỡ lỗi ADB đang tắt | Kiểm tra IP và Wi-Fi; bật lại gỡ lỗi ADB |
| `pm path` không có dòng `package:` | Gói chưa có trên loa hoặc tên gói khác | Chạy `adb shell pm list packages \| grep -i voice` |
| `INSTALL_FAILED_...` khi cài lại | Chữ ký khác hoặc phiên bản cũ hơn đang chạy | Đọc thông báo lỗi; **không** gỡ AI BOX nếu chưa có bản sao |
| `pull` bị lỗi quyền | Đường dẫn sai | Chạy lại `pm path` và copy đúng đường dẫn |

## Tham khảo

- [docs/04-cai-loa.md](04-cai-loa.md): cài QZPLAY lên loa.
- [docs/12-ben-thu-ba.md](12-ben-thu-ba.md): danh sách bên thứ ba.
- [docs/14-khoa-api.md](14-khoa-api.md): khoá và bí mật.
