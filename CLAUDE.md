# CLAUDE.md — hướng dẫn cho agent làm việc trên repo QZPLAY (bản tự host)

## Mục tiêu
Bản chia sẻ sạch của hệ thống QZPLAY (phát YouTube/nhạc lên loa Phicomm R1 qua AI BOX, kèm hub, app, karaoke) để người khác tự host. Mọi thay đổi phải giữ repo ở trạng thái **không chứa dữ liệu riêng**.

## Ràng buộc bắt buộc
1. **Không đưa bí mật vào mã nguồn**: mật khẩu, token, khoá API, webhook id, cookie, `.env`, `passwd`, `*.jks`/`pass.txt`. Dùng biến môi trường và `.env.example` (giá trị giả).
2. **Không commit khoá ký** (`android/keystore/`) và không thêm APK/`.so`/model/ghi âm/log vào repo.
3. **Placeholder**: trong MÃ dùng `YOUR_DOMAIN`, `YOUR_SERVER_IP`, `YOUR_SPEAKER_IP`, `YOUR_LOA_DOMAIN`, `YOUR_MQTT_DOMAIN`, `YOUR_USER_DOMAIN`, `YOUR_SSH_USER`, `YOUR_SPEAKER_ID`, `CHANGE_ME_*`. Tên tác giả/công ty trong mã là `QZAI` (không dùng placeholder). Trong TÀI LIỆU (`docs/`, README) dùng giá trị mẫu thống nhất: `example.com`, `r1.example.com`, `r1mqtt.example.com`, `r1loa.example.com`, `r1user.example.com`, `192.168.1.50` (máy chủ), `192.168.1.60` (loa), `myuser`, `r1_xxxxxxxxxxxx`. Mỗi tài liệu cài đặt có bảng "Giá trị mẫu → bạn thay bằng gì → lấy ở đâu". Không đưa IP thật, tên miền thật, đường dẫn `/srv/...`, `C:\Users\...`, tên người, email, tên máy hay id loa thật vào repo. Mẫu riêng của chủ dự án nằm trong `.secret-patterns` (không commit).
4. **Không chép mã của dự án khác** (VBot, TriTue). Chỉ ghi liên kết và hướng dẫn cài riêng; QZPLAY chỉ có glue code gọi tới các dịch vụ đó.
5. Không thêm tính năng tải/lưu video YouTube hoặc vượt giới hạn phát nền.
6. Không thêm mã giả danh hoặc thay thế AI BOX của nhà cung cấp; không mở khoá tính năng trả phí.
7. Package mẫu là `com.example.qzplay.*` (thư mục `src/com/example/qzplay/`); tài liệu hướng dẫn đổi khi phát hành riêng. Tác giả/giấy phép: `QZAI`, GPL-3.0-or-later. Mọi mã/dữ liệu chuyển đổi hoặc tham khảo từ dự án khác phải ghi trong `CREDITS.md`. Không đưa thông tin hay thương hiệu cá nhân vào repo.

## Cấu trúc
- `hub/` (Python aiohttp + Dockerfile), `mosquitto/config/`, `docker-compose.yml`, `.env.example`
- `speaker-page/`, `r1link-app/`, `setup/`, `android/`, `karaoke/`, `windows/src/`, `card/`, `homeassistant/`, `user/`
- `docs/` (tiếng Việt), `scripts/` (kiểm tra bí mật, đồng bộ thẻ, tạo mật khẩu MQTT)

## Quy ước
- Tài liệu và chú thích viết **tiếng Việt**; tên file/biến theo tiếng Anh hoặc không dấu như mã gốc.
- Thẻ `card/r1-youtube-card.js` và `hub/www/card.js` phải giống nhau: sau khi sửa thẻ, chạy `sh scripts/dong-bo-card.sh`.
- Trước mỗi commit: `sh scripts/kiem-tra-bi-mat.sh` phải báo OK. Mẫu riêng đọc từ `.secret-patterns` (xem `.secret-patterns.example`); không đưa mẫu riêng vào repo.
- Không sửa logic tính năng khi làm việc đóng gói; chỉ tham số hoá cấu hình.

## Việc còn mở (cần chủ dự án quyết)
- Xác nhận giấy phép và link của các mục "cần xác nhận" trong `CREDITS.md` (Hilbert allpass, Freeverb, icon MDI, ...).
- Liên kết chính thức của VBot và tích hợp `phicomm_r1`.
- Script đóng gói Windows (`build_win.py`) chưa có trong repo.
- Vị trí cài `homeassistant/websocket_proxy.py` chưa được xác nhận.
