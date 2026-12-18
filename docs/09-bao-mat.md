# 9. Bảo mật

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `192.168.1.50` | IP LAN máy chủ hub | [docs/02](02-yeu-cau.md) |
| `r1.example.com` | tên miền hub (từ xa) | [docs/13](13-truy-cap-tu-xa.md) |
| `CHANGE_ME_*` | chuỗi ngẫu nhiên ≥ 24 ký tự | `python3 -c "import secrets; print(secrets.token_urlsafe(24))"` |
| `.secret-patterns` | file mẫu riêng của bạn, **không commit** | copy từ `.secret-patterns.example`, điền thông tin của bạn |

Danh sách khoá và nơi cất: [docs/14](14-khoa-api.md).

## Nguyên tắc

1. **Mọi mật khẩu và token nằm trong `.env` hoặc `mosquitto/config/passwd`**, không nằm trong mã nguồn và không commit.
2. **MQTT (1883) không mở ra Internet.** Chỉ đưa WebSocket (9002) ra ngoài, qua HTTPS (tunnel hoặc reverse proxy).
3. **AI BOX shell (cổng 8080) không có mật khẩu**: chỉ dùng trong LAN tin cậy, không port-forward, không đưa qua tunnel.
4. Hub chỉ lưu **SHA-256 của token** ghép điện thoại; mã ghép 6 số chỉ đọc được trong mạng nhà.
5. Cookie phiên của hub: `HttpOnly`, `Secure`, `SameSite=Lax`, thời hạn 12 giờ.
6. Trang quản trị `/admin` và `/api/brain` **không mở qua tunnel** (hub nhận biết qua header `CF-Connecting-IP`).
7. Khoá ký APK (`android/keystore/`) là bí mật: sao lưu riêng, không chia sẻ.

## Checklist trước khi dùng từ Internet

- [ ] Đã đổi `ADMIN_PASS` và `MQTT_PASS` (chuỗi ≥ 24 ký tự ngẫu nhiên).
  - **Kiểm tra:** `grep -c 'CHANGE_ME' .env` cho ra `0`.
- [ ] `mosquitto.conf` có `allow_anonymous false` (đã có sẵn trong mẫu).
  - **Kiểm tra:** `grep allow_anonymous mosquitto/config/mosquitto.conf` in hai dòng `allow_anonymous false`.
- [ ] Cổng 1883 không được router chuyển tiếp (port forwarding).
  - **Kiểm tra:** từ mạng ngoài, `nc -vz <IP-công-cộng-của-bạn> 1883` phải không kết nối được.
- [ ] Cổng 9002 chỉ lắng nghe `127.0.0.1` (đã cấu hình trong `docker-compose.yml`).
  - **Kiểm tra:** `docker compose port mosquitto 9002` in `127.0.0.1:9002`.
- [ ] Trang admin không mở qua tunnel.
  - **Kiểm tra:** `curl -s -o /dev/null -w '%{http_code}\n' https://r1.example.com/admin` cho `404`.
- [ ] Không có `.env`, `passwd`, `*.jks`, `pass.txt` trong bản sao lưu công khai.
- [ ] Chạy `sh scripts/kiem-tra-bi-mat.sh` trước khi đẩy mã lên bất kỳ nơi nào.
  - **Kiểm tra:** script in `OK: không thấy bí mật/dữ liệu riêng...` và thoát mã 0.

## Mẫu riêng cho `kiem-tra-bi-mat.sh`

Script quét các mẫu chung (khoá, token, IP LAN, email). Mẫu **riêng** của bạn (tên miền, IP thật, tên máy, id loa thật) đặt trong file cục bộ không commit:

```sh
cp .secret-patterns.example .secret-patterns
nano .secret-patterns          # điền mẫu của bạn, mỗi dòng một biểu thức grep -E
sh scripts/kiem-tra-bi-mat.sh
```

Có thể đặt file mẫu ngoài repo:

```sh
QZPLAY_SECRET_PATTERNS=/duong/dan/ngoai/repo/mau-cua-toi sh scripts/kiem-tra-bi-mat.sh
```

Lưu ý: khi có mục khớp, script in **cả dòng khớp** để bạn sửa, và dòng đó có thể chứa thông tin riêng. Đừng dán kết quả quét lên diễn đàn hay issue công khai.

## Nếu nghi lộ thông tin

1. Đổi `MQTT_PASS` (`scripts/tao-mat-khau-mqtt.sh`), `ADMIN_PASS` (trong `/admin`), `TRITUE_TOKEN` (trong TriTue), và tạo lại webhook HA ([docs/14](14-khoa-api.md)).
2. Thu hồi token ghép điện thoại: xoá mục tương ứng trong `hub/data/hub.json` và ghép lại.
3. Nếu lộ file tunnel Cloudflare (`~/.cloudflared/*.json`): xoá tunnel và tạo tunnel mới ([docs/13](13-truy-cap-tu-xa.md)).
4. Với khoá ký APK bị lộ: tạo khoá mới. Mọi người phải cài lại (mất cập nhật tại chỗ).
5. Kiểm tra lịch sử git: nếu bí mật đã từng được commit, **đổi bí mật trước**, rồi mới xử lý lịch sử.
