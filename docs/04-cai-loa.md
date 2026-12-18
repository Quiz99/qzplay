# 4. Cài QZPLAY lên loa Phicomm R1

Loa cần có **AI BOX** (firmware của nhà cung cấp). Các bước dưới đây thêm: **R1 Link** (dịch vụ nền), **trang Play Media** (cổng 8090) và **tài khoản R1 Hub** cho loa.

Trước khi làm: hub đã chạy ([docs/03](03-cai-hub-docker.md)), loa và máy chủ cùng mạng LAN, và đã có bên thứ ba cần thiết ([docs/12](12-ben-thu-ba.md)). Muốn tự sao lưu AI BOX từ loa của mình: [docs/15](15-sao-luu-ai-box.md).

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `192.168.1.50` | IP LAN của máy chủ hub | như [docs/03](03-cai-hub-docker.md) |
| `192.168.1.60` | IP LAN của loa | trang router, hoặc `adb shell ip addr show wlan0` khi đã kết nối |
| `myuser` | tài khoản SSH tới máy chủ hub (dùng khoá SSH) | `whoami` trên máy chủ |
| `r1_xxxxxxxxxxxx` | id loa: `r1_` + 12 ký tự hex của MAC Wi-Fi, viết thường, bỏ dấu `:` | `adb shell cat /sys/class/net/wlan0/address`. Ví dụ MAC `00:11:22:33:44:55` → `r1_001122334455` |
| `/opt/qzplay/hub/data/setup` | thư mục setup trên máy chủ | đường dẫn repo trên máy chủ, cộng `hub/data/setup` |
| `media_player.loa_r1_vi_du` | thực thể media_player của loa trong Home Assistant | Home Assistant → Cài đặt → Thiết bị & dịch vụ → Thực thể |

Mã nguồn của loa có sẵn `YOUR_SPEAKER_IP`, `YOUR_SERVER_IP` và `YOUR_SSH_USER`: các biến môi trường bên dưới đặt giá trị thật, không cần sửa mã.

## Tổng quan các cách cài

| Tình huống | Cách |
|---|---|
| Loa mới/chưa có QZPLAY, có ADB | Cách A: lệnh ADB chạy `install.sh` từ hub |
| Loa đã có AI BOX, muốn đẩy trang 8090 | Cách B: `speaker-page/build_and_install.py` |
| Loa đã có R1 Link | Cách C: cập nhật OTA từ hub (nút Cập nhật trong app) |

## Bước 0: Đóng gói gói cài (làm một lần, và mỗi khi có bản mới)

Trên máy dựng (PC của bạn), cần có sẵn hai file, do bước build trong [docs/05](05-app-android.md) tạo ra:
- `android/dist/PlayMusicR1.apk`
- `r1link-app/dist/R1Link.apk`

Đặt biến môi trường rồi chạy (ví dụ dùng bash/Git Bash):

```sh
export QZPLAY_SSH=myuser@192.168.1.50
export QZPLAY_SETUP_DIR=/opt/qzplay/hub/data/setup
python3 setup/build_setup.py
```

Script dựng `VERSION`, `VERSIONS`, `SHA256SUMS`, `manifest.json`, `install.sh`, `R1Link.apk`, `playmusic.tar` rồi tải lên máy chủ bằng `scp`. Máy chủ cần quyền `sudo` để ghi vào `QZPLAY_SETUP_DIR`.

**Kiểm tra bước này đã đúng:**

```sh
ssh myuser@192.168.1.50 "cat /opt/qzplay/hub/data/setup/VERSION"
curl -s http://192.168.1.50:8102/setup/VERSION
```

Mong đợi: hai lệnh in cùng một số nguyên (phiên bản gói). Nếu không khớp, chạy lại `build_setup.py`.

Tự dựng thủ công (nếu không dùng script): tạo thư mục gồm các file trên; `VERSION` là một số nguyên tăng dần; `SHA256SUMS` gồm dòng `sha256  tên-file`; `manifest.json` có dạng `{"version": n, "files": [{"name": "...", "sha256": "..."}]}`. R1 Link kiểm SHA-256 trước khi chạy `install.sh`.

> Gói `--lan` (APK gốc của AI BOX) **không có trong repo**. Chỉ dùng nếu bạn có sẵn các file đó một cách hợp pháp trên máy mình. Xem [docs/15](15-sao-luu-ai-box.md).

## Cách A: Loa mới qua ADB

Bật gỡ lỗi ADB trên loa (theo hướng dẫn của AI BOX), rồi từ máy tính trong cùng mạng:

```sh
adb connect 192.168.1.60:5555
adb shell "/system/bin/busybox wget -q -O - http://192.168.1.50:8102/setup/install.sh | sh"
```

**Kiểm tra bước kết nối đã đúng:** `adb connect` in `connected to 192.168.1.60:5555`, và `adb devices` có dòng `192.168.1.60:5555    device`.

Trên Windows có sẵn file `setup/CAI-LOA-MOI.bat`: chạy, nhập IP loa (ví dụ `192.168.1.60`). File này tìm `adb.exe` trong `%USERPROFILE%\Downloads\Update-PhicommR1-v5.2.0\`; nếu bạn để `adb.exe` ở nơi khác, sửa đường dẫn trong file (dòng khai báo `ADB`).

`install.sh` sẽ: tải gói từ hub (kiểm SHA-256), cài trang 8090, cài R1 Link và ghi cấu hình MQTT của loa. Nếu loa chưa có AI BOX, script cũng thử cài các gói kèm từ `/setup/lan/` (chỉ có khi bạn đã đặt file ở đó, xem [docs/15](15-sao-luu-ai-box.md)). Chạy lại bao nhiêu lần cũng được; phần đã đủ thì bỏ qua.

**Kiểm tra bước này đã đúng** (sau khoảng 1–2 phút):

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.60:8090/
curl -s http://192.168.1.50:8100/r1/speakers.json
```

Mong đợi: dòng đầu `200`; dòng sau có mục của loa (`r1_xxxxxxxxxxxx`) sau khi loa kết nối MQTT. Nếu chưa có, đợi thêm và xem [docs/10](10-xu-ly-su-co.md).

## Cách B: Loa đã có AI BOX, đẩy trang 8090

Trên máy dựng:

```sh
pip install websockets
export SPEAKER_IP=192.168.1.60
python3 speaker-page/build_and_install.py            # build icon, đẩy file, khởi động web server
# Lần đầu, bước build icon tải SVG Material Design Icons từ jsDelivr: máy dựng cần Internet.
python3 speaker-page/build_and_install.py start      # chỉ khởi động lại (sau khi loa khởi động lại)
python3 speaker-page/build_and_install.py stop       # dừng
python3 speaker-page/build_and_install.py --loa 192.168.1.60   # loa khác
```

Script nói chuyện với shell của AI BOX qua WebSocket **cổng 8080 không có mật khẩu**: chỉ chạy trong mạng LAN tin cậy.

**Id webhook Home Assistant** (nếu bạn dùng HA để phát YouTube, xem [docs/07](07-home-assistant.md)) được lấy một trong hai cách:

Cách 1, qua SSH tới máy chủ (đọc file chỉ đọc trên máy chủ):

```sh
export QZPLAY_SSH_HOST=myuser@192.168.1.50
export QZPLAY_WEBHOOK_FILE=/opt/qzplay/hub/data/ha-webhook-id
```

Cách 2, đặt trực tiếp id (chỉ id, không phải URL):

```sh
export HA_WEBHOOK=r1-playmusic-0123456789abcdef
```

Nếu không có webhook, YouTube vẫn chạy qua đường hub/R1 Link nhưng không đi qua HA.

**Kiểm tra bước này đã đúng:**

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.60:8090/
```

Mong đợi: `200`. Mở trình duyệt tới `http://192.168.1.60:8090/` để thấy trang Play Media.

## Cách C: Cập nhật OTA

Khi có gói mới trên hub, R1 Link trên loa tải `manifest.json`, kiểm SHA-256, rồi chạy `install.sh` đã tải. Trong app điện thoại có nút **Cập nhật** tương ứng. Không cần USB.

**Kiểm tra bước này đã đúng:** trong app, mục hệ thống/loa hiển thị phiên bản mới sau khi cập nhật. Hoặc so sánh:

```sh
curl -s https://r1.example.com/setup/VERSION
```

với số phiên bản đang chạy trên loa (xem `VERSIONS` trong gói, do R1 Link báo lại).

## Ghép điện thoại với loa

Trong app điện thoại: mở, chọn **Thêm loa**, quét hoặc nhập IP loa (ví dụ `192.168.1.60`), rồi ghép bằng mã 6 số hiện trên loa.

Mã ghép đọc được trong mạng nhà qua cổng 8095 của loa:

```sh
curl -s http://192.168.1.60:8095/pair
```

**Kiểm tra bước này đã đúng:** kết quả là JSON có các trường `"id":"r1_xxxxxxxxxxxx"`, `"code"` (6 chữ số) và `"exp"` (thời điểm hết hạn). Mã chỉ dùng trong mạng nhà; khi `exp` đã qua, đọc lại mã mới.

## Lưu ý về độ trễ và âm thanh

- Dùng **Wi-Fi 5 GHz** cho loa khi có thể; sóng 2,4 GHz nhiễu hơn và làm tăng trễ.
- **Không** tự đổi thiết lập HAL âm thanh (ví dụ `setprop audio_hal.period_size`) và **không** khởi động lại dịch vụ `media` trên loa khi không cần. Việc này làm tắt cổng 8080 và trang 8090 cho tới khi hệ thống tự lên lại (xem [docs/08](08-karaoke.md)).
- Thẻ chỉ kèm 2 preset âm thanh tự làm ("Đầm vừa", "Cân bằng"). Muốn chỉnh thêm, dùng chức năng EQ của AI BOX.

## Gỡ hoặc khôi phục

Loa vẫn là loa AI BOX gốc khi bạn không cài QZPLAY. Gỡ R1 Link và trang 8090 bằng cách xoá thư mục `/sdcard/playmusic` và dịch vụ R1 Link trong Cài đặt Android (hoặc `pm uninstall com.example.qzplay.r1link` qua ADB).

**Cảnh báo:** đây là thao tác trên loa của bạn. Làm cẩn thận, và chỉ xoá đúng gói `com.example.qzplay.r1link`, không xoá `info.dourok.voicebot`.

**Kiểm tra sau khi gỡ:**

```sh
adb shell pm path com.example.qzplay.r1link
```

Mong đợi: không có dòng `package:` nào (gói đã gỡ). `adb shell pm path info.dourok.voicebot` vẫn có dòng `package:`.
