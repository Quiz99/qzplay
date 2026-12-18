# 10. Xử lý sự cố thường gặp

| Triệu chứng | Nguyên nhân thường gặp | Cách kiểm tra/khắc phục |
|---|---|---|
| `docker compose up` báo thiếu `.env` | Chưa tạo | `cp .env.example .env` rồi sửa |
| Hub khởi động rồi thoát, log `KeyError: 'MQTT_USER'` | Thiếu biến trong `.env` | Kiểm tra `MQTT_USER`, `MQTT_PASS` |
| Hub không ghi được `/data` | Quyền thư mục | `sudo chown -R 1000:1000 hub/data hub/out` |
| Loa không xuất hiện trong danh bạ | Loa chưa kết nối MQTT hoặc chưa có tài khoản | Xem `docker compose logs mosquitto`; kiểm tra `hub/data/provision` đã được xử lý chưa |
| `hub/data/provision/*.line` không biến mất | Dịch vụ systemd `r1-provision` chưa chạy | `systemctl status r1-provision.path`; kiểm tra `QZPLAY_DIR` trong service |
| Loa ghép được nhưng không nhận lệnh | Sai tài khoản ACL hoặc topic | Kiểm tra `acl` (mẫu `acl.example`), đúng `pattern readwrite r1/%u/#` |
| Trang 8090 không mở sau khi loa khởi động lại | Web server của loa không tự chạy lại | `python3 speaker-page/build_and_install.py start` |
| Trang 8090 tắt đột ngột khi chỉnh âm thanh/karaoke | Đã khởi động lại dịch vụ `media` | Khởi động lại loa, chạy `start` |
| Cài loa báo `checksum` sai | Gói bị hỏng khi tải hoặc `SHA256SUMS` cũ | Chạy lại `build_setup.py` để dựng lại gói |
| `apksigner verify` lỗi | Khoá ký bị đổi | Dùng đúng `android/keystore/r1.jks` đã tạo lần đầu |
| App điện thoại không tìm thấy loa | Khác mạng hoặc chưa thêm loa | Đảm bảo cùng Wi-Fi; thêm loa bằng IP trong app |
| Điều khiển từ xa không hoạt động | Reverse proxy/HTTPS sai, hoặc `PUBLIC_ORIGIN` sai | Đúng tên miền trong `.env`; mở `https://r1.example.com/api/login` kiểm tra (thay bằng tên miền của bạn) |
| WebSocket (loa qua MQTT WS) bị ngắt | Proxy không hỗ trợ Upgrade | Thêm `Upgrade`/`Connection` header (xem docs/03) |
| Karaoke có tiếng hú | Mic gần loa, chưa bật chống hú | Đưa điện thoại xa loa; giảm âm lượng loa |
| Karaoke trễ hoặc rung | Wi-Fi 2,4 GHz hoặc quá tải | Chuyển sang 5 GHz; đặt router gần |
| YouTube không phát qua HA | Sai `HA_WEBHOOK` hoặc automation tắt | Kiểm tra id trong `.env` và trong automation |
| Hub báo lỗi `ffmpeg` khi đổi tông | Image thiếu `ffmpeg` | `docker compose build --no-cache hub` |
| `https://r1.example.com/` báo `502` (Cloudflare) | Hub hoặc tunnel không chạy | `docker compose ps`; `sudo systemctl status cloudflared`; xem [docs/13](13-truy-cap-tu-xa.md) |
| `r1mqtt.example.com` không trả `101` khi kiểm tra | Mosquitto không lắng nghe `127.0.0.1:9002` hoặc thiếu `--http1.1` khi kiểm tra | `docker compose ps mosquitto`; chạy lại lệnh kiểm tra có `--http1.1` |
| `/admin` trả `404` qua tên miền | Đúng thiết kế: trang quản trị chỉ mở trong mạng nhà | Vào `http://192.168.1.50:8102/admin` từ mạng nhà |
| `/admin` trả `404` trong mạng nhà | `ADMIN_PASS` đang trống | Đặt `ADMIN_PASS` trong `.env`, rồi `docker compose up -d hub` |
| Loa không tải được gói cài, báo `checksum` | Gói `SHA256SUMS` cũ | `python3 setup/build_setup.py` (xem [docs/04](04-cai-loa.md)) |
| `mosquitto_sub ... not authorised` | Mật khẩu `MQTT_PASS` trong `.env` khác với `passwd` | Chạy lại `sh scripts/tao-mat-khau-mqtt.sh r1hub "<MQTT_PASS>"` rồi `docker compose restart mosquitto` |
| `YOUTUBE` báo lỗi `401`/`403` từ TriTue | `TRITUE_TOKEN` không khớp với TriTue | Xem [docs/14, mục 5](14-khoa-api.md) |

## Thu thập thông tin để hỏi

Khi cần hỏi trên diễn đàn/issue, gửi: phiên bản (`git rev-parse --short HEAD`), đoạn log (đã **che** mật khẩu, IP, token, tên miền), và các bước tái hiện. Ví dụ che: thay `192.168.1.50` bằng `192.168.x.x`, `r1.example.com` bằng `<tên-miền>`. Không gửi `.env`, `passwd`, `hub.json` hay file APK khoá ký.
