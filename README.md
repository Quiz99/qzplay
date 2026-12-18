<div align="center">

# 🎵 QZPLAY

### YouTube & nhạc cho loa Phicomm R1 — trên máy tính, điện thoại và trình duyệt

**Tự host trên server của bạn · Nhiều loa · AI và giọng nói riêng · Karaoke qua Wi-Fi**

![GPL-3.0](https://img.shields.io/badge/giấy_phép-GPL--3.0-blue) ![Self-hosted](https://img.shields.io/badge/tự_host-Docker-2496ED) ![Tiếng Việt](https://img.shields.io/badge/ngôn_ngữ-Tiếng_Việt-red) ![Loa](https://img.shields.io/badge/loa-Phicomm_R1_+_AI_BOX-8A2BE2)

![QZPLAY trên PC, điện thoại và web](docs/images/qzplay-tong-quan.png)

<sub>Ảnh minh hoạ, dữ liệu giả.</sub>

</div>

---

## ✨ QZPLAY làm được gì?

| | |
|---|---|
| 🔎 **Tìm và phát YouTube** như app YouTube quen thuộc: phát ra loa R1, hoặc xem ngay trên máy đang cầm. | 🔊 **Nhiều loa trong một app**: loa ở nhà, phòng ngủ, quán… cùng mạng hay khác mạng. Chấm xanh/đỏ cho biết loa nào đang bật. |
| 💻 **Đủ mọi màn hình**: app Windows, app Android, iPhone (thêm vào màn hình chính), trình duyệt, thẻ Home Assistant. | ⬆️ **Cập nhật loa một chạm**: vòng đèn trên loa chạy khi đang cập nhật, nháy xanh khi xong, loa tự khởi động lại. |
| 🏠 **Tự host, tự quản lý**: mọi thứ chạy trên server của bạn bằng Docker. Không phụ thuộc máy chủ của người khác. | 🤖 **AI riêng (tuỳ chọn)**: gắn khoá Gemini hoặc máy chủ AI kiểu OpenAI của bạn; bật/tắt AI cho từng thiết bị. |
| 🎙️ **Giọng nói riêng (tuỳ chọn)**: dùng máy chủ STT/TTS (Wyoming) của bạn để loa nghe và đọc tiếng Việt. | 🎤 **Karaoke qua Wi-Fi**: điện thoại làm mic, trễ khoảng 85 ms trên Wi-Fi 5 GHz, có echo, reverb, chống hú, đổi tông nhạc. |

## 📸 Ảnh giao diện

<table>
<tr>
<td width="62%"><img src="docs/images/app-pc.png" alt="App PC"><br><sub><b>App PC</b> — tìm bài, phát trên máy hoặc ra loa</sub></td>
<td width="38%"><img src="docs/images/app-dien-thoai.png" alt="App điện thoại"><br><sub><b>App điện thoại</b> — gọn trong một tay</sub></td>
</tr>
<tr>
<td><img src="docs/images/karaoke-giao-dien.png" alt="Karaoke"><br><sub><b>Karaoke</b> — chỉnh mic, hiệu ứng, chống hú, tông nhạc (ảnh mô phỏng)</sub></td>
<td><img src="docs/images/app-chon-loa.png" alt="Chọn loa"><br><sub><b>Nhiều loa</b> — chọn loa, cập nhật từ xa</sub></td>
</tr>
</table>

<sub>Tất cả là dữ liệu minh hoạ, không phải màn hình của người dùng thật.</sub>

## 🚀 Cài đặt

### Cách dễ nhất: nhờ trợ lý AI cài giúp

Hầu hết mọi người không cần đọc kỹ thuật. Mở trợ lý AI biết dùng dòng lệnh (Claude Code, Cursor, Copilot…) trên máy có quyền vào server của bạn, rồi dán đoạn sau:

```text
Hãy cài QZPLAY từ https://github.com/Quiz99/qzplay cho tôi.
Đọc README.md và làm lần lượt theo docs/02 → docs/03 → docs/04 (thêm docs/13 nếu tôi muốn dùng từ ngoài nhà).
Server của tôi: <IP server>, loa Phicomm R1 đã có AI BOX: <IP loa>.
Hỏi tôi trước khi đổi cấu hình mạng/router hoặc mở cổng ra Internet.
Không in mật khẩu, khoá API ra màn hình; ghi chúng vào file .env.
```

### Tự cài

| Bước | Việc | Hướng dẫn |
|:-:|---|---|
| 1 | Chuẩn bị: server Linux có Docker, loa R1 đã có AI BOX, Wi-Fi 5 GHz cho karaoke | [docs/02](docs/02-yeu-cau.md) |
| 2 | Chạy hub + MQTT bằng Docker | [docs/03](docs/03-cai-hub-docker.md) |
| 3 | Cài lên loa (trang 8090, R1 Link, OTA) | [docs/04](docs/04-cai-loa.md) |
| 4 | App Android / Windows | [docs/05](docs/05-app-android.md) · [docs/06](docs/06-app-windows.md) |
| 5 | *(tuỳ chọn)* Home Assistant (thẻ cài qua **HACS**: [qzplay-card](https://github.com/Quiz99/qzplay-card)) · Karaoke | [docs/07](docs/07-home-assistant.md) · [docs/08](docs/08-karaoke.md) |
| 6 | *(tuỳ chọn)* Dùng từ ngoài nhà: Cloudflare Tunnel, Tailscale | [docs/13](docs/13-truy-cap-tu-xa.md) |
| 7 | *(tuỳ chọn)* AI riêng, giọng nói, khoá API | [docs/14](docs/14-khoa-api.md) |

Chưa có AI BOX trên loa? Xem cách **tự sao lưu từ loa của bạn**: [docs/15](docs/15-sao-luu-ai-box.md). QZPLAY không kèm file AI BOX.

## 📚 Tài liệu chi tiết

<details>
<summary>Danh sách đầy đủ (dành cho người cài đặt và trợ lý AI)</summary>

| Tài liệu | Nội dung |
|---|---|
| [01 – Tổng quan](docs/01-tong-quan.md) | Kiến trúc, các thành phần, sơ đồ luồng |
| [02 – Yêu cầu](docs/02-yeu-cau.md) | Phần cứng, mạng, phần mềm cần có |
| [03 – Cài hub](docs/03-cai-hub-docker.md) | Docker compose, `.env`, Mosquitto, reverse proxy |
| [04 – Cài loa](docs/04-cai-loa.md) | Trang loa, R1 Link, OTA, chế độ trễ thấp |
| [05 – App Android](docs/05-app-android.md) | Build không cần Gradle, tự tạo khoá ký, đổi tên gói |
| [06 – App Windows](docs/06-app-windows.md) | Build bằng .NET, WebView2 |
| [07 – Home Assistant](docs/07-home-assistant.md) | Thẻ Lovelace, webhook, hỏi AI |
| [08 – Karaoke](docs/08-karaoke.md) | Cách dùng, Wi-Fi 5 GHz, giới hạn |
| [09 – Bảo mật](docs/09-bao-mat.md) | Cổng nào không được mở, đổi mật khẩu |
| [10 – Xử lý sự cố](docs/10-xu-ly-su-co.md) | Lỗi thường gặp |
| [11 – Tham số hoá](docs/11-tham-so-hoa.md) | Chỗ cần thay `YOUR_...` trong mã |
| [12 – Bên thứ ba](docs/12-ben-thu-ba.md) | Những gì phải tự cài, nguồn, giấy phép |
| [13 – Truy cập từ xa](docs/13-truy-cap-tu-xa.md) | Cloudflare Tunnel, Tailscale, chỉ LAN |
| [14 – Khoá API](docs/14-khoa-api.md) | Lấy khoá ở đâu, điền vào đâu, kiểm tra |
| [15 – Sao lưu AI BOX](docs/15-sao-luu-ai-box.md) | Tự sao lưu từ loa của bạn bằng adb |

Trong tài liệu, mọi ví dụ dùng giá trị mẫu: `example.com`, `192.168.1.50` (server), `192.168.1.60` (loa), `myuser`, `r1_xxxxxxxxxxxx`. Thay bằng của bạn theo bảng ở đầu mỗi tài liệu.

</details>

<details>
<summary>Cấu trúc thư mục</summary>

| Thư mục | Nội dung |
|---|---|
| `hub/` | Hub Python + Dockerfile, `www/` (trang web) |
| `mosquitto/`, `docker-compose.yml`, `.env.example` | MQTT và cấu hình chạy |
| `deploy/` | Mẫu reverse proxy |
| `speaker-page/` | Trang trên loa (cổng 8090) |
| `r1link-app/` | Dịch vụ R1 Link chạy trên loa |
| `setup/` | Bộ cài / cập nhật loa |
| `android/` · `windows/src/` · `user/` | App điện thoại · app PC · bản QZPLAY Lite |
| `karaoke/` | App karaoke (điện thoại + loa) |
| `card/` · `homeassistant/` | Thẻ Home Assistant và tích hợp |
| `scripts/` | Tạo mật khẩu MQTT, kiểm tra bí mật trước khi chia sẻ |

</details>

## 🙏 Ghi nguồn

QZPLAY đứng trên vai nhiều dự án khác. Những phần phải tự cài (AI BOX, máy phát YouTube của TriTue2011, Home Assistant, Mosquitto…) và mọi mã/tài nguyên tham khảo được ghi rõ tác giả, link và giấy phép trong **[CREDITS.md](CREDITS.md)** và [docs/12](docs/12-ben-thu-ba.md). Mục nào ghi "cần bổ sung" — rất mong cộng đồng góp thông tin.

## ⚖️ Giấy phép

Copyright (C) 2026 **QZAI** — [GPL-3.0-or-later](LICENSE).

QZPLAY là phần mềm tự do: bạn được dùng, sửa và phân phối lại theo GNU GPL phiên bản 3 hoặc mới hơn. Bản sửa đổi phát hành lại cũng phải mở mã theo GPL. Phần mềm **không có bảo hành**.

## ⚠️ Miễn trừ trách nhiệm

Đọc **[DISCLAIMER.md](DISCLAIMER.md)** trước khi cài. Tóm tắt:

- Phần mềm cung cấp **"nguyên trạng"**, không bảo hành (điều 15–16 GPL-3.0). Can thiệp vào loa là bạn tự chịu rủi ro.
- QZAI không chịu trách nhiệm về loa hỏng, mất bảo hành, mất dữ liệu, hay lộ mạng/server do cấu hình.
- QZPLAY **không liên kết** với Phicomm, nhà phát triển AI BOX, YouTube/Google hay dự án bên thứ ba; nhãn hiệu thuộc chủ sở hữu.
- Bạn tự tuân thủ điều khoản YouTube, các dịch vụ khác và luật bản quyền nơi bạn ở.
- Bạn tự bảo mật khoá API, mật khẩu, tunnel. **Không mở cổng 8080 (shell AI BOX) hay 1883 (MQTT) ra Internet.**

## 🤝 Đóng góp

Chào đón góp ý, báo lỗi và pull request. Trước khi gửi mã: chạy `sh scripts/kiem-tra-bi-mat.sh` để chắc không lộ thông tin riêng. Lỗi bảo mật xin báo riêng cho chủ dự án, không đăng công khai.
