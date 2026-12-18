# 11. Tham số hoá: những chỗ phải thay

Repo **không** chứa địa chỉ, tên miền hay định danh thật. Chỗ nào cần giá trị riêng được ghi là **placeholder** có tiền tố `YOUR_` (trong mã) hoặc `CHANGE_ME_` (trong `.env.example`). Trang này cho biết **thay bằng gì** (ví dụ cụ thể) và **thay ở file nào**.

Có hai nhóm:

- **Biến môi trường/`.env`**: đọc lúc chạy (hub, script dựng). **Ưu tiên dùng cách này**, không cần sửa mã.
- **Hằng số trong mã**: phải sửa rồi build lại (app Android, app Windows, thẻ JS, R1 Link).

## Giá trị ví dụ dùng trong tài liệu

Mọi tài liệu dùng cùng bộ ví dụ này để bạn dễ đối chiếu:

| Ví dụ | Ý nghĩa |
|---|---|
| `r1.example.com` | tên miền HTTPS của hub |
| `r1mqtt.example.com` | tên miền WebSocket MQTT cho loa (cổng 9002) |
| `r1loa.example.com` | tên miền trang 8090 của loa (tuỳ chọn) |
| `r1user.example.com` | tên miền bản QZPLAY Lite (tuỳ chọn) |
| `192.168.1.50` | IP LAN máy chủ hub |
| `192.168.1.60` | IP LAN loa |
| `myuser` | tài khoản Linux/SSH trên máy chủ |
| `r1_xxxxxxxxxxxx` | id loa: `r1_` + 12 ký tự hex của MAC Wi-Fi |

## Bảng placeholder trong mã

| Placeholder | Ý nghĩa | Thay bằng (ví dụ) | Nằm ở (ví dụ) |
|---|---|---|---|
| `YOUR_DOMAIN` | Tên miền HTTPS của hub | `r1.example.com` | `hub/hub.py` (`ORIGIN`, mặc định `PUBLIC_ORIGIN`), `card/r1-youtube-card.js` (`R1_HUB`), `android/src/.../Installer.java` (`HUB`), `android/src/.../MainActivity.java` (`REMOTE_HOST`), `r1link-app/.../Ota.java` (`BASE`), `r1link-app/.../Player.java`, `windows/src/Program.cs` (`Home`, `UpdateInfo`), `speaker-page/app.js`, `hub/www/*` |
| `YOUR_LOA_DOMAIN` | Tên miền trang 8090 của loa | `r1loa.example.com` (hoặc bỏ) | `android/build_apk.py` (`FLAVOR`), `android/.../MainActivity.java`, `windows/src/MainForm.cs` (`PageHost`) |
| `YOUR_USER_DOMAIN` | Tên miền bản người dùng (QZPLAY Lite) | `r1user.example.com` | `android/build_apk.py` (cờ `user`) |
| `YOUR_MQTT_DOMAIN` | WebSocket MQTT từ xa | `r1mqtt.example.com` | `r1link-app/.../LinkService.java` (`DEFAULT_REMOTE`, dạng `wss://r1mqtt.example.com/`), `deploy/Caddyfile.example` |
| `YOUR_SERVER_IP` | IP LAN máy chủ hub | `192.168.1.50` | `hub/hub.py` (`LAN_MQTT`, `LAN_SETUP`, `LAN_BASE`), `setup/install.sh` (`HUB`), `setup/CAI-LOA-MOI.bat`, `r1link-app/.../Player.java`, `android/build_apk.py`, `android/.../MainActivity.java` (`HUB`), `karaoke/build_lib.sh`, `speaker-page/app.js` (`HUB_LIST`), `speaker-page/yt.sh` (HA), `windows/src/Scanner.cs` (`HubList`), `hub/scripts/test_hub.py` |
| `YOUR_SPEAKER_IP` | IP LAN của loa | `192.168.1.60` | `speaker-page/build_and_install.py` (`SPEAKER_IP` đọc từ biến môi trường `SPEAKER_IP`), `speaker-page/day_app.py`, `karaoke/.../MicActivity.java` (ô IP mặc định), `hub/www/cai.html` (ví dụ) |
| `YOUR_SPEAKER_ID` | Id loa có webhook HA: `r1_` + 12 ký tự hex MAC | `r1_xxxxxxxxxxxx` | `hub/hub.py` (`HA_WEBHOOK_SPEAKER`, cũng đặt được trong `.env`) |
| `YOUR_SSH_USER` | Tài khoản SSH trên máy chủ | `myuser` | `karaoke/build_lib.sh` (`QZPLAY_SSH`), `setup/build_setup.py` (`QZPLAY_SSH`) |
| `YOUR_HA_USER` | Tài khoản MQTT của Home Assistant | `myuser` | `mosquitto/config/acl.example` (xoá khối nếu không dùng HA) |
| `YOUR_TRITUE_HOST` | Máy phát TriTue | `192.168.1.50:8099` | `.env.example` (`TRITUE_URL`) |
| `YOUR_WYOMING_HOST` | Máy chủ giọng đọc Wyoming (tuỳ chọn) | `192.168.1.50` | `.env.example` (chú thích `TTS_HOST`) |
| `YOUR_DLNA_SPEAKER` | Thực thể media_player DLNA của loa trong HA | `media_player.loa_r1_vi_du` | `docs/07` (mẫu automation) |
| `CHANGE_ME_*` | Mật khẩu/token | chuỗi ngẫu nhiên | `.env.example` |

Lưu ý: `YOUR_SERVER_IP` ở `hub/www/cai.html` và `speaker-page/app.js` nằm trong mã chạy trên trình duyệt hoặc loa. Chỉ cần thay đúng giá trị; không thay ở chỗ khác.

## Biến môi trường (không cần sửa mã)

| Biến | Dùng bởi | Ví dụ | Ghi chú |
|---|---|---|---|
| `PUBLIC_ORIGIN` | hub | `https://r1.example.com` | địa chỉ HTTPS công khai |
| `LAN_MQTT_HOST` | hub | `192.168.1.50` | IP máy chủ cho loa |
| `LAN_BASE`, `LAN_SETUP` | hub | `http://192.168.1.50:8102` | cổng 8102 |
| `MQTT_HOST`, `MQTT_USER`, `MQTT_PASS` | hub | `mosquitto`, `r1hub`, `CHANGE_ME_...` | `MQTT_USER`, `MQTT_PASS` **bắt buộc** |
| `ADMIN_PASS` | hub | chuỗi ngẫu nhiên | để trống thì `/admin` trả 404 |
| `HA_WEBHOOK`, `HA_WEBHOOK_SPEAKER` | hub | `r1-playmusic-0123456789abcdef`, `r1_xxxxxxxxxxxx` | id webhook, không phải URL |
| `TRITUE_URL`, `TRITUE_TOKEN` | hub | `http://192.168.1.50:8099`, token | máy phát YouTube bên thứ ba |
| `TTS_HOST`, `TTS_PORT`, `TTS_VOICE` | hub | `192.168.1.50`, `10300`, tên giọng | Wyoming, tuỳ chọn |
| `DATA`, `OUT`, `WWW`, `SETUP`, `BIND`, `PORT` | hub | mặc định trong `docker-compose.yml` | đường dẫn và cổng trong container |
| `QZPLAY_DIR` | `hub/scripts/r1-provision.sh` | `/opt/qzplay` | thư mục chứa `docker-compose.yml` |
| `QZPLAY_SSH` | `setup/build_setup.py`, `karaoke/build_lib.sh` | `myuser@192.168.1.50` | khoá SSH, không mật khẩu |
| `QZPLAY_SETUP_DIR` | `setup/build_setup.py` | `/opt/qzplay/hub/data/setup` | thư mục setup trên máy chủ |
| `SPEAKER_IP` | `speaker-page/build_and_install.py` | `192.168.1.60` | IP loa |
| `QZPLAY_SSH_HOST`, `QZPLAY_WEBHOOK_FILE` | `speaker-page/build_and_install.py` | `myuser@192.168.1.50` | đọc id webhook qua SSH (tuỳ chọn) |
| `HA_WEBHOOK` | `speaker-page/build_and_install.py` | `r1-playmusic-0123456789abcdef` | id webhook trực tiếp |
| `NDK_ROOT` | `karaoke/build_lib.sh` | `/opt/android-ndk-r27c` | NDK r27c |
| `ANDROID_HOME` | các `build_apk.py` | `$HOME/Android/Sdk` | SDK Android |
| `QZPLAY_SECRET_PATTERNS` | `scripts/kiem-tra-bi-mat.sh` | `/duong/dan/mau-rieng` | file mẫu riêng ngoài repo |

Chi tiết khoá và mật khẩu: [docs/14](14-khoa-api.md).

## Đổi mã định danh (tuỳ chọn)

- **Package Android** `com.example.qzplay.*` (và `com.example.qzplay.r1karaoke`, `com.example.qzplay.r1link`, `com.example.qzplay.r1playmusic`, `com.example.qzplay.r1user`): xem [docs/05](05-app-android.md), mục đổi package.
- **Tên công ty/tác giả** `QZAI` trong `windows/src/QZPLAY.csproj`, `app.manifest` và `Setup.cs`.
- **Tên thực thể** VBot trong thẻ (`R1_PRE`, `R1_SUF` trong `card/r1-youtube-card.js`).

## Kiểm tra còn sót

Chạy ở thư mục gốc repo:

```sh
grep -rn "YOUR_" . --exclude-dir=.git --exclude-dir=docs --exclude=README.md | cut -c1-160
sh scripts/kiem-tra-bi-mat.sh
```

**Kiểm tra bước này đã đúng:**
- Lệnh `grep` chỉ in các dòng bạn **chưa** thay. Nếu bạn đã thay hết, không có dòng nào.
- `scripts/kiem-tra-bi-mat.sh` in `OK`.

Các dòng `YOUR_` còn lại trong ví dụ chú thích là bình thường; đọc kỹ từng dòng trước khi kết luận.
