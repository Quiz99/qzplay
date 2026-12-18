# 3. Cài hub (R1 Hub) bằng Docker Compose

Hub gồm ba container: **mosquitto** (MQTT), **hub** (Python aiohttp) và **nginx** (phục vụ danh bạ loa trong nhà). Cấu hình nằm trong `docker-compose.yml` và `.env`.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `192.168.1.50` | IP LAN **cố định** của máy chủ hub | `ip -4 addr show` trên máy chủ; đặt DHCP reservation trên router |
| `192.168.1.60` | IP LAN của loa | trang router, hoặc `adb shell ip addr` khi đã kết nối |
| `r1.example.com` | tên miền HTTPS của hub (chỉ khi truy cập từ xa) | tên miền của bạn, trỏ về máy chủ; xem [docs/13](13-truy-cap-tu-xa.md) |
| `r1mqtt.example.com` | tên miền WebSocket MQTT (chỉ khi truy cập từ xa) | tên miền của bạn; xem [docs/13](13-truy-cap-tu-xa.md) |
| `myuser` | tài khoản Linux trên máy chủ | `whoami` trên máy chủ |
| `CHANGE_ME_MQTT_PASSWORD` | mật khẩu MQTT ngẫu nhiên | `python3 -c "import secrets; print(secrets.token_urlsafe(24))"` |
| `CHANGE_ME_ADMIN_PASSWORD` | mật khẩu trang quản trị ngẫu nhiên | như trên |
| `r1_xxxxxxxxxxxx` | id loa (để bật webhook Home Assistant, nếu dùng) | [docs/04](04-cai-loa.md) |

Tất cả khoá và mật khẩu: [docs/14](14-khoa-api.md).

## Bước 0: Kiểm tra máy chủ

```sh
docker --version && docker compose version
```

**Kiểm tra bước này đã đúng:** cả hai lệnh in phiên bản, ví dụ `Docker version 27.x` và `Docker Compose version v2.x`. Nếu `docker compose` không có, cài Docker Compose v2.

## Bước 1: Lấy mã nguồn

```sh
sudo mkdir -p /opt/qzplay
sudo chown myuser:myuser /opt/qzplay
git clone <địa-chỉ-repo-của-bạn> /opt/qzplay
cd /opt/qzplay
```

Thay `<địa-chỉ-repo-của-bạn>` bằng đường dẫn repo của bạn (ví dụ repo riêng trên máy chủ Git của bạn, hoặc thư mục bạn copy vào).

**Kiểm tra bước này đã đúng:**

```sh
ls /opt/qzplay/docker-compose.yml /opt/qzplay/.env.example
```

Mong đợi: hai đường dẫn được in ra, không báo `No such file`.

## Bước 2: Tạo file `.env`

```sh
cd /opt/qzplay
cp .env.example .env
nano .env            # hoặc trình soạn thảo bất kỳ
```

Sửa tối thiểu các dòng sau. Ví dụ dưới đây dùng giá trị mẫu, bạn thay bằng giá trị thật:

```sh
# Nếu chỉ dùng trong LAN, đặt PUBLIC_ORIGIN=http://192.168.1.50:8102
PUBLIC_ORIGIN=https://r1.example.com
LAN_MQTT_HOST=192.168.1.50
LAN_BASE=http://192.168.1.50:8102
LAN_SETUP=http://192.168.1.50:8102/setup/install.sh
MQTT_USER=r1hub
# Hai dòng dưới: thay CHANGE_ME_* bằng chuỗi ngẫu nhiên thật
MQTT_PASS=CHANGE_ME_MQTT_PASSWORD
ADMIN_PASS=CHANGE_ME_ADMIN_PASSWORD
```

Giải thích từng biến:

| Biến | Ý nghĩa | Bắt buộc? |
|---|---|---|
| `PUBLIC_ORIGIN` | Địa chỉ HTTPS công khai của hub | Có khi dùng từ xa |
| `LAN_MQTT_HOST` | IP LAN của máy chủ; loa dùng để kết nối MQTT | Có |
| `LAN_BASE`, `LAN_SETUP` | Cùng IP LAN, cổng 8102; loa tải gói cài từ đây | Có |
| `MQTT_USER`, `MQTT_PASS` | Tài khoản hub trên Mosquitto | **Bắt buộc** (thiếu là hub không khởi động) |
| `ADMIN_PASS` | Mật khẩu trang `/admin` | Nên có |
| `HA_WEBHOOK`, `HA_WEBHOOK_SPEAKER` | Webhook Home Assistant | Tuỳ chọn ([docs/07](07-home-assistant.md)) |
| `TRITUE_URL`, `TRITUE_TOKEN` | Máy phát YouTube TriTue | Tuỳ chọn ([docs/12](12-ben-thu-ba.md)) |
| `TTS_HOST`, `TTS_PORT`, `TTS_VOICE` | Giọng đọc Wyoming | Tuỳ chọn |

Tạo mật khẩu ngẫu nhiên:

```sh
python3 -c "import secrets; print(secrets.token_urlsafe(24))"
```

**Không commit `.env`** (đã có trong `.gitignore`).

**Kiểm tra bước này đã đúng:**

```sh
grep -c 'CHANGE_ME' .env
```

Mong đợi: `0` (không còn giá trị mẫu). Nếu ra số khác 0, mở `.env` và đổi các mật khẩu `CHANGE_ME_*`. Kiểm tra thêm `grep -E '^(MQTT_USER|MQTT_PASS)=' .env` phải có đủ hai dòng.

## Bước 3: Tạo tài khoản MQTT cho hub

```sh
sh scripts/tao-mat-khau-mqtt.sh r1hub "$(grep ^MQTT_PASS= .env | cut -d= -f2-)"
```

Lệnh ghi `mosquitto/config/passwd` (băm mật khẩu, không lưu bản rõ). Với các loa mới, hub tự sinh tài khoản và ghi qua thư mục `provision` (bước 6).

Tạo file ACL từ mẫu:

```sh
cp mosquitto/config/acl.example mosquitto/config/acl
```

Mở `mosquitto/config/acl` và sửa `user YOUR_HA_USER` thành tên tài khoản MQTT của Home Assistant, ví dụ `user myuser`. Nếu chưa dùng Home Assistant, **xoá** hẳn khối `user YOUR_HA_USER` và dòng `topic` dưới nó.

**Kiểm tra bước này đã đúng:**

```sh
ls -l mosquitto/config/passwd mosquitto/config/acl
grep -c 'YOUR_HA_USER' mosquitto/config/acl
```

Mong đợi: cả hai file tồn tại; số đếm `0` (nếu bạn không dùng HA, khối đã bị xoá; nếu dùng HA, đã thay bằng tên thật).

## Bước 4: Chuẩn bị thư mục dữ liệu

```sh
mkdir -p hub/data/provision hub/data/setup hub/out mosquitto/data mosquitto/log
sudo chown -R 1000:1000 hub/data hub/out    # hub chạy với UID 1000
```

**Kiểm tra bước này đã đúng:**

```sh
ls -ld hub/data hub/out
```

Mong đợi: chủ sở hữu là số `1000` (ví dụ `drwxr-xr-x 1000 1000 ... hub/data`).

## Bước 5: Khởi động

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f hub        # xem lỗi nếu có (Ctrl+C để thoát)
```

**Kiểm tra bước này đã đúng:**

```sh
docker compose ps --format '{{.Service}} {{.State}}'
```

Mong đợi: ba dòng `mosquitto running`, `hub running`, `nginx running`. Nếu `hub` ở trạng thái `restarting`, xem `docker compose logs --tail=50 hub` (thường là thiếu biến trong `.env`, xem [docs/10](10-xu-ly-su-co.md)).

Kiểm tra trong mạng nhà (chạy từ máy khác trong LAN):

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.50:8102/
curl -s http://192.168.1.50:8100/r1/speakers.json
```

Mong đợi: dòng đầu `200` hoặc `3xx`; dòng sau là JSON (có thể là `[]` khi chưa có loa).

## Bước 6: Thư mục provision (cấp tài khoản cho loa mới)

Hub ghi yêu cầu tài khoản MQTT cho loa vào `hub/data/provision/*.line`. Một tiến trình trên **máy chủ** (không nằm trong container) phải chuyển các dòng đó vào `mosquitto/config/passwd` và báo Mosquitto tải lại. Script `hub/scripts/r1-provision.sh` làm việc đó.

Cài như dịch vụ systemd. Các file mẫu dùng đường dẫn `/opt/qzplay`; nếu bạn để repo ở nơi khác, sửa dòng `Environment=QZPLAY_DIR=...` và `ExecStart=...` trong file `.service`:

```sh
sudo cp hub/scripts/systemd/r1-provision.path hub/scripts/systemd/r1-provision.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now r1-provision.path
```

Máy chủ cần quyền chạy `docker kill -s HUP mosquitto` (thêm user vào nhóm `docker`, ví dụ `sudo usermod -aG docker myuser`, rồi đăng nhập lại).

**Kiểm tra bước này đã đúng:**

```sh
systemctl is-active r1-provision.path
```

Mong đợi: `active`.

## Bước 7: Mở cổng và truy cập từ xa (nếu cần)

| Cổng | Phạm vi | Mục đích |
|---|---|---|
| 8102/TCP | LAN | Hub: ghép loa, gói cài, trang quản trị |
| 8100/TCP | LAN | Danh bạ loa cho app trong nhà |
| 1883/TCP | LAN | MQTT (loa, HA). **Không mở ra Internet** |
| 9002/TCP | `127.0.0.1` | WebSocket MQTT, chuyển qua tunnel hoặc proxy |

**Không cần mở cổng 80/443 trên router** nếu dùng Cloudflare Tunnel: xem [docs/13](13-truy-cap-tu-xa.md). Chỉ mở 80/443 khi tự làm reverse proxy HTTPS (ví dụ Caddy) như dưới đây.

Ví dụ Caddy, file mẫu `deploy/Caddyfile.example`. Thay hai tên miền thật vào:

```
r1.example.com {
    reverse_proxy 127.0.0.1:8102
}
r1mqtt.example.com {
    reverse_proxy 127.0.0.1:9002
}
```

Sau đó `sudo systemctl reload caddy`. Caddy cần DNS trỏ về máy chủ và cổng 80, 443 mở ra Internet.

Nginx (tương đương): `location /` chuyển tới `127.0.0.1:8102`; riêng WebSocket cần thêm `proxy_set_header Upgrade $http_upgrade;` và `proxy_set_header Connection "upgrade";`.

**Kiểm tra bước này đã đúng** (từ mạng khác mạng nhà):

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://r1.example.com/
```

Mong đợi: `200` hoặc `3xx`.

Sau khi có HTTPS, đặt `PUBLIC_ORIGIN=https://r1.example.com` trong `.env` rồi `docker compose up -d hub`.

## Bước 8: Đăng nhập trang quản trị

Mở `http://192.168.1.50:8102/admin` từ mạng nhà, đăng nhập bằng `ADMIN_PASS` (tên người dùng tuỳ ý, ví dụ `myuser`). Đổi mật khẩu trong trang đó; hub lưu bản đã đổi dưới dạng băm trong `hub/data/admin.json`.

**Kiểm tra bước này đã đúng:**

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.50:8102/admin
```

Mong đợi: `401` (cần đăng nhập). Nếu ra `404`, `ADMIN_PASS` đang trống trong `.env`.

## Cập nhật hub

```sh
cd /opt/qzplay
git pull
docker compose up -d --build hub
```

**Kiểm tra bước này đã đúng:** `docker compose ps hub` báo `running`, và `docker compose logs --tail=5 hub` không có lỗi.

## Sao lưu

Sao lưu các thư mục và file: `hub/data/` (trạng thái, danh sách máy đã ghép, gói setup), `mosquitto/config/` (passwd, acl) và `.env`. Mất `hub/data/hub.json` nghĩa là phải ghép lại điện thoại.

Lưu bản sao **ngoài** repo, mã hoá nếu có thể, vì `.env` và `passwd` chứa mật khẩu.

**Kiểm tra bước này đã đúng:** `tar -tzf sao-luu-qzplay.tar.gz | grep -E 'hub/data/hub.json|\.env'` liệt kê đủ hai file (sau khi bạn tạo bản sao bằng `tar -czf sao-luu-qzplay.tar.gz hub/data mosquitto/config .env`).
