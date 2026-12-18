# QiZo — phát nhạc & YouTube lên loa Phicomm R1 (bản tự host)

QiZo giúp bạn **phát YouTube và nhạc lên loa Phicomm R1 đã cài AI BOX**, điều khiển từ điện thoại Android, PC Windows và Home Assistant, kèm chế độ karaoke qua mạng LAN. Bạn tự host toàn bộ trên máy chủ Linux của mình.

> Đây là bản **sạch để chia sẻ**: không có khoá ký, mật khẩu, địa chỉ hay dữ liệu riêng.
> Trong tài liệu, mọi ví dụ dùng giá trị mẫu: `example.com`, `r1.example.com`, `192.168.1.50` (máy chủ), `192.168.1.60` (loa), `myuser`, `r1_xxxxxxxxxxxx` (id loa). Trong mã nguồn, chỗ cần thay được đánh dấu `YOUR_...`; danh sách và cách thay: [docs/11-tham-so-hoa.md](docs/11-tham-so-hoa.md).

## Tính năng

- Trang **Play Media** trên loa (cổng 8090): tìm và phát nhạc, YouTube qua máy phát bên thứ ba.
- **R1 Link**: dịch vụ nền trên loa, nhận lệnh qua MQTT, cập nhật OTA từ hub.
- **R1 Hub**: ghép điện thoại bằng mã 6 số, điều khiển từ xa qua HTTPS, trang admin, gói cài loa.
- App **điện thoại Android** và app **PC Windows** (WebView2).
- Tích hợp **Home Assistant**: thẻ Lovelace, webhook phát YouTube, hỏi AI.
- **Karaoke**: mic điện thoại → loa qua UDP, có chống hú (xem lưu ý trong tài liệu).

## Kiến trúc nhanh

```
Điện thoại/PC --HTTPS--> Reverse proxy --> Hub (Docker) <--MQTT--> Mosquitto <--> R1 Link trên loa
                                                                      ^
                                                       Home Assistant -+
```

Chi tiết và sơ đồ: [docs/01-tong-quan.md](docs/01-tong-quan.md).

## Bắt đầu nhanh

1. Đọc [docs/02-yeu-cau.md](docs/02-yeu-cau.md).
2. Cài hub: [docs/03-cai-hub-docker.md](docs/03-cai-hub-docker.md) — `cp .env.example .env`, sửa, `docker compose up -d --build`.
3. Cài lên loa: [docs/04-cai-loa.md](docs/04-cai-loa.md).
4. Build app: [docs/05-app-android.md](docs/05-app-android.md) (Android), [docs/06-app-windows.md](docs/06-app-windows.md) (Windows).
5. (Tuỳ chọn) Home Assistant: [docs/07-home-assistant.md](docs/07-home-assistant.md); karaoke: [docs/08-karaoke.md](docs/08-karaoke.md).
6. (Tuỳ chọn) Điều khiển từ ngoài nhà: [docs/13-truy-cap-tu-xa.md](docs/13-truy-cap-tu-xa.md) (Cloudflare Tunnel, Tailscale hoặc chỉ LAN).
7. Khoá, mật khẩu, token cần chuẩn bị: [docs/14-khoa-api.md](docs/14-khoa-api.md). Tự sao lưu AI BOX từ loa của bạn: [docs/15-sao-luu-ai-box.md](docs/15-sao-luu-ai-box.md).

Trước khi đưa mã lên bất kỳ nơi nào: `sh scripts/kiem-tra-bi-mat.sh`. Mẫu riêng của bạn (tên miền, IP thật) đặt trong `.secret-patterns` (không commit); mẫu ví dụ: `.secret-patterns.example`.

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `hub/` | Hub Python + Dockerfile, `www/` (trang web), `scripts/` (provisioning, kiểm thử, systemd) |
| `mosquitto/config/` | `mosquitto.conf`, mẫu `acl.example` (không có `passwd`) |
| `docker-compose.yml`, `.env.example` | Chạy hub + Mosquitto + nginx |
| `deploy/` | Mẫu reverse proxy (Caddy) |
| `speaker-page/` | Trang Play Media và script cài lên loa |
| `r1link-app/` | Dịch vụ R1 Link (Android, chạy trên loa) |
| `setup/` | `install.sh` (cài/cập nhật loa), `build_setup.py` (dựng gói OTA) |
| `android/` | App điện thoại (PlayMusic/QiZo) |
| `karaoke/` | App karaoke (điện thoại + loa) |
| `windows/src/` | App PC (WinForms + WebView2, net48) |
| `card/` | Thẻ Lovelace `r1-youtube-card.js` |
| `homeassistant/` | Proxy WebSocket, dịch vụ hỏi AI, cấu hình HA mẫu |
| `user/` | Giao diện bản người dùng (QiZo Lite) |
| `scripts/` | Tiện ích: tạo mật khẩu MQTT, đồng bộ thẻ, kiểm tra bí mật |
| `docs/` | Hướng dẫn chi tiết bằng tiếng Việt |

## Ảnh demo

Ảnh dưới đây là **dữ liệu minh hoạ** (giả), không phải màn hình thật của người dùng nào.

![Chọn loa trong app điện thoại](docs/images/app-chon-loa.png)

*Chọn loa trong app điện thoại (dữ liệu minh hoạ).*

![Giao diện karaoke](docs/images/karaoke-giao-dien.png)

*Giao diện karaoke: **ảnh mô phỏng**, không chụp từ máy thật.*

Luồng âm thanh karaoke và so sánh các cách kết nối: xem [docs/08](docs/08-karaoke.md) (ảnh minh hoạ dữ liệu giả).

## Thành phần bên thứ ba và ghi nguồn

QiZo **không kèm** AI BOX, VBot, máy phát TriTue, Home Assistant, giọng đọc, hay APK gốc của nhà cung cấp. Bảng nguồn, tác giả, giấy phép và liên kết: [docs/12-ben-thu-ba.md](docs/12-ben-thu-ba.md). Ghi nguồn mã và dữ liệu được chuyển đổi hoặc tham khảo: [CREDITS.md](CREDITS.md).

## Giấy phép

Copyright (C) 2026 QZAI — GPL-3.0-or-later

QiZo là phần mềm tự do: bạn có thể phân phối lại và/hoặc sửa đổi theo điều khoản của GNU General Public License phiên bản 3 (hoặc, tuỳ chọn, bất kỳ phiên bản sau nào) do Free Software Foundation xuất bản. Phần mềm được phân phối với hy vọng hữu ích, nhưng **KHÔNG CÓ BẢO HÀNH**; kể cả không có bảo đảm ngầm về khả năng bán được hay phù hợp với mục đích cụ thể. Xem toàn văn trong [LICENSE](LICENSE).

## Miễn trừ trách nhiệm

Đọc [DISCLAIMER.md](DISCLAIMER.md) trước khi cài đặt. Tóm tắt:

- Phần mềm cung cấp **"nguyên trạng"**, không bảo hành (xem điều 15–16 của GPL-3.0).
- QZAI không chịu trách nhiệm về loa bị hỏng, mất bảo hành, mất dữ liệu, hoặc lộ mạng/máy chủ do cấu hình của bạn.
- QiZo **không liên kết** với Phicomm, nhà phát triển AI BOX, YouTube/Google hay các dự án bên thứ ba; nhãn hiệu thuộc chủ sở hữu tương ứng.
- Bạn tự tuân thủ điều khoản của YouTube và các dịch vụ khác, cùng luật bản quyền nơi bạn sinh sống.
- Bạn tự bảo mật khoá API, mật khẩu và tunnel. **Không mở cổng shell AI BOX (8080) ra Internet.**

## Đóng góp và bảo mật

Không mở cổng MQTT (1883) ra Internet; đọc [docs/09-bao-mat.md](docs/09-bao-mat.md) trước khi đưa hệ thống ra ngoài mạng nhà. Báo lỗi bảo mật riêng tư cho chủ dự án, không đăng công khai.
