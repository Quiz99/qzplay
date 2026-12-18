# 1. Tổng quan kiến trúc QZPLAY

QZPLAY là bộ công cụ tự host để **phát YouTube và nhạc lên loa Phicomm R1** (đã cài AI BOX), điều khiển từ điện thoại, PC và Home Assistant, kèm chế độ karaoke.

## Các thành phần

| Thành phần | Thư mục | Chạy ở đâu | Vai trò |
|---|---|---|---|
| Loa Phicomm R1 + AI BOX | (phần cứng) | Loa | Phần cứng và hệ điều hành của nhà cung cấp, không đi kèm trong repo |
| Trang Play Media (cổng 8090) | `speaker-page/` | Loa | Giao diện nhạc/YouTube chạy trên loa, phục vụ bằng busybox httpd |
| R1 Link | `r1link-app/`, `setup/` | Loa | Dịch vụ nền: giữ kết nối MQTT với hub, nhận lệnh, phát YouTube qua luồng từ hub, cập nhật OTA |
| Hub (R1 Hub) | `hub/` | Máy chủ Linux (Docker) | Ghép điện thoại, đăng nhập, chuyển lệnh tới loa qua MQTT, trang điều khiển từ xa, gói cài loa, cấp tài khoản MQTT |
| Mosquitto | `mosquitto/` (cấu hình) | Máy chủ (Docker) | Broker MQTT giữa hub, loa và Home Assistant |
| App điện thoại | `android/` | Điện thoại Android | Vỏ WebView bọc trang điều khiển, tự tìm loa trong nhà, điều khiển từ xa qua hub |
| App PC | `windows/src/` | Windows 10/11 | Cửa sổ WebView2 mở trang điều khiển; tự tìm loa trong mạng |
| Karaoke | `karaoke/` | Điện thoại + loa | Mic điện thoại gửi UDP sang loa, loa phát trộn với nhạc |
| Thẻ Home Assistant | `card/`, `homeassistant/` | Home Assistant | Thẻ Lovelace `r1-youtube-card` và các endpoint WebSocket proxy |
| Trang người dùng (QZPLAY Lite) | `user/` | Máy chủ/web | Giao diện tìm và phát nhạc không cần loa |

## Sơ đồ luồng (văn bản)

```
  [Điện thoại / PC / trình duyệt]
        |  HTTPS (reverse proxy)                 Wi-Fi nhà (LAN)
        v                                        v
  [Hub :8102] <---- MQTT 1883 / WS 9002 ----> [Mosquitto] <----> [R1 Link trên loa]
        |                                        ^                    |
        |  yêu cầu phát YouTube                  |                    |  WebSocket :8080 / :8082
        v                                        |                    v
  [TriTue player :8099] (bên thứ ba)        [Home Assistant]     [AI BOX + VBot + trang :8090]
        |                                        ^
        +--- luồng audio ----> loa (DLNA) <------+  (webhook HA "R1 Play Music", khi bật)
```

Mermaid (xem trên GitHub hoặc công cụ hỗ trợ):

```mermaid
flowchart LR
  P[Điện thoại / PC] -- HTTPS --> RP[Reverse proxy]
  RP --> H[Hub :8102]
  H <-- MQTT --> M[(Mosquitto)]
  L[R1 Link trên loa] <-- MQTT --> M
  HA[Home Assistant] <-- MQTT --> M
  H -- /api/integration --> T[TriTue player :8099 - bên thứ ba]
  L -- WebSocket --> AB[AI BOX :8080/:8082]
  Pg[Trang Play Media :8090] --> VB[VBot 127.0.0.1:8081 - bên thứ ba]
  HA -- webhook --> T
  T -- DLNA --> L
```

## Luồng chính

1. **Phát YouTube từ điện thoại tới loa**: app gọi hub → hub gọi máy phát TriTue để lấy luồng → hub gửi lệnh qua MQTT tới R1 Link → R1 Link phát luồng (hoặc qua webhook Home Assistant → TriTue → DLNA lên loa).
2. **Điều khiển nhạc trên loa**: trang `:8090` trên loa gọi VBot (cục bộ) để tìm và phát nhạc; trình duyệt nói chuyện trực tiếp với AI BOX qua WebSocket.
3. **Ghép điện thoại**: hub cấp mã 6 số (đọc trong mạng nhà), điện thoại đổi lấy token dài hạn. Hub chỉ lưu SHA-256 của token.
4. **Karaoke**: điện thoại thu mic → UDP cổng 8110 tới app karaoke trên loa → AudioTrack/OpenSL ES trộn với nhạc.

## Nguyên tắc thiết kế cần nhớ

- Loa không mở cổng ra Internet; mọi truy cập từ xa đi qua hub HTTPS và MQTT WebSocket có xác thực.
- Mật khẩu MQTT của loa được hub sinh ra và ghi vào Mosquitto qua thư mục `provision` (xem `hub/scripts/r1-provision.sh`).
- Cổng 8080 của AI BOX không có mật khẩu: chỉ dùng trong mạng LAN tin cậy.
