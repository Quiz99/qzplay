# 12. Phần mềm bên thứ ba, nguồn và tác giả

QZPLAY **không chứa** mã, APK, model hay dữ liệu của các dự án dưới đây. Bạn cần cài riêng, theo hướng dẫn của tác giả. Liên kết chỉ là điểm bắt đầu; luôn kiểm tra giấy phép trước khi dùng.

Quy ước trong các bảng:
- **Link** chỉ ghi khi đã kiểm chứng (kho mã, trang chính thức). Ô ghi **"cần chủ dự án bổ sung"** nghĩa là repo chưa xác minh được nguồn; **không** tự điền link đoán.
- **Giấy phép** ghi theo kho mã trên GitHub khi có (mục "đã kiểm trên GitHub"). Ô ghi "cần xác nhận" nghĩa là chưa kiểm được; đọc file LICENSE của dự án trước khi dùng hoặc phát hành lại.

## Bảng A: Cần tự cài (bên thứ ba bạn phải có để chạy QZPLAY)

| Thành phần | Tác giả / tổ chức | Link gốc | Giấy phép | Dùng để làm gì trong QZPLAY | Cài ở đâu |
|---|---|---|---|---|---|
| **AI BOX** (gói `info.dourok.voicebot`, firmware loa Phicomm R1) | cần chủ dự án bổ sung | cần chủ dự án bổ sung | của nhà cung cấp/firmware, không kèm repo | hệ điều hành của loa; cổng 8080 (shell) và 8082 (WebSocket) cho R1 Link | [docs/04](04-cai-loa.md); sao lưu: [docs/15](15-sao-luu-ai-box.md) |
| **VBot** (dịch vụ nhạc cục bộ, `127.0.0.1:8081`) | cần chủ dự án bổ sung (tên dự án và tác giả) | cần chủ dự án bổ sung | cần xác nhận | nhạc trên trang Play Media (`speaker-page/api.sh`) | [docs/04](04-cai-loa.md) (cần có trên loa) |
| **TriTue YouTube** (máy phát luồng, add-on/tích hợp HA) | TriTue2011 | https://github.com/TriTue2011/youtube | MIT (đã kiểm trên GitHub) | lấy luồng YouTube qua `POST /api/integration/stream`; hub gọi `TRITUE_URL` | [docs/07, mục 7.3](07-home-assistant.md); [docs/14, mục 5](14-khoa-api.md) |
| **Home Assistant** | Dự án mã nguồn mở Home Assistant | https://www.home-assistant.io; mã nguồn: https://github.com/home-assistant/core | Apache-2.0 (đã kiểm trên GitHub, kho `home-assistant/core`) | thẻ Lovelace, webhook phát YouTube, hỏi AI | [docs/07](07-home-assistant.md) |
| **Tích hợp `phicomm_r1`** (HA) | cần chủ dự án bổ sung | cần chủ dự án bổ sung | cần xác nhận | thực thể loa trong HA; proxy WebSocket dùng tích hợp này | [docs/07, mục 7.2](07-home-assistant.md) (cần xác nhận cách cài) |
| **Eclipse Mosquitto** (broker MQTT) | Eclipse Mosquitto (dự án của Eclipse Foundation) | https://mosquitto.org; mã nguồn: https://github.com/eclipse-mosquitto/mosquitto | EPL-2.0 OR BSD-3-Clause (đã kiểm file LICENSE.txt) | MQTT giữa hub, loa và HA | [docs/03](03-cai-hub-docker.md) (image `eclipse-mosquitto:2`) |
| **cloudflared** (Cloudflare Tunnel, tuỳ chọn) | Cloudflare | https://github.com/cloudflare/cloudflared | Apache-2.0 (đã kiểm trên GitHub) | đưa hub và MQTT WebSocket ra Internet | [docs/13](13-truy-cap-tu-xa.md) |
| **Tailscale** (tuỳ chọn) | Tailscale | https://tailscale.com | theo từng thành phần; cần xác nhận | phương án truy cập từ xa không cần tên miền | [docs/13, phương án A](13-truy-cap-tu-xa.md) (chưa kiểm chứng) |
| **Docker Engine** và **Docker Compose** | Docker; cộng đồng Moby | https://github.com/moby/moby; https://github.com/docker/compose | Apache-2.0 (đã kiểm trên GitHub) | chạy hub, Mosquitto và nginx | [docs/02](02-yeu-cau.md), [docs/03](03-cai-hub-docker.md) |
| **ffmpeg** | Dự án FFmpeg | https://ffmpeg.org | LGPL/GPL tuỳ cách build; cần xác nhận cho gói Debian trong image | đổi cao độ nhạc khi chuyển tông (hub) | [docs/08](08-karaoke.md); có sẵn trong `hub/Dockerfile` |
| **rubberband** | Breakfast Quay (kho `breakfastquay/rubberband`) | https://github.com/breakfastquay/rubberband | GPL-2.0 (đã kiểm trên GitHub); có giấy phép thương mại riêng | đổi tông chất lượng cao cho karaoke và nhạc | [docs/08](08-karaoke.md); gói Debian trong image hub |
| **Caddy** (reverse proxy HTTPS, tuỳ chọn) | Caddy | https://github.com/caddyserver/caddy | Apache-2.0 (đã kiểm trên GitHub) | HTTPS tự động cho hub | [docs/03, bước 7](03-cai-hub-docker.md); `deploy/Caddyfile.example` |
| **nginx** (danh bạ loa `:8100`) | nginx | https://github.com/nginx/nginx | BSD-2-Clause (đã kiểm trên GitHub) | phục vụ `speakers.json` trong LAN | `docker-compose.yml` (image `nginx:1.27-alpine`) |
| **aiohttp** | aio-libs | https://github.com/aio-libs/aiohttp | Apache-2.0 (đã kiểm trên GitHub) | khung web của hub (Python) | `hub/Dockerfile` |
| **yt-dlp** | yt-dlp | https://github.com/yt-dlp/yt-dlp | The Unlicense (đã kiểm trên GitHub) | lấy thông tin video cho hub | `hub/Dockerfile` |
| **Wyoming** (giao thức giọng đọc, tuỳ chọn) | Open Home Foundation (kho `OHF-Voice/wyoming`) | https://github.com/OHF-Voice/wyoming | MIT (đã kiểm trên GitHub) | giọng đọc "Hỏi AI" qua `TTS_HOST` | [docs/14, mục 7](14-khoa-api.md); cài máy chủ Wyoming theo tài liệu của kho |
| **Giọng đọc Wyoming tiếng Việt** (ví dụ `ngoc-huyen-moi`) | cần chủ dự án bổ sung | cần chủ dự án bổ sung | cần xác nhận | giọng đọc; không kèm model | cài theo dự án của tác giả giọng |
| **Android SDK** (build-tools 34.0.0, platform android-34) | Google | https://developer.android.com/studio | điều khoản của Google (cần xác nhận) | build APK (`aapt2`, `d8`, `apksigner`) | [docs/05](05-app-android.md) |
| **Android NDK r27c** | Google | https://developer.android.com/ndk | điều khoản của Google (cần xác nhận) | biên dịch `libfast.so` cho karaoke | [docs/08](08-karaoke.md) |
| **JDK 17** | OpenJDK | https://openjdk.org | GPL-2.0 với ngoại lệ Classpath (cần xác nhận bản bạn cài) | `javac`, `keytool` | [docs/05](05-app-android.md) |
| **.NET SDK** (net48) | Microsoft / .NET Foundation | https://dotnet.microsoft.com | MIT (cần xác nhận với gói bạn cài) | build app Windows | [docs/06](06-app-windows.md) |
| **WebView2 Runtime** | Microsoft | https://developer.microsoft.com/microsoft-edge/webview2/ | điều khoản của Microsoft (cần xác nhận) | cửa sổ app PC (thường có sẵn trên Windows 11) | [docs/06](06-app-windows.md) |
| **Microsoft.Web.WebView2** (NuGet) | Microsoft | https://www.nuget.org/packages/Microsoft.Web.WebView2 | cần xác nhận | thư viện WebView2 cho WinForms | `windows/src/QZPLAY.csproj` (`dotnet restore`) |
| **Microsoft.NETFramework.ReferenceAssemblies** (NuGet) | Microsoft | https://www.nuget.org/packages/Microsoft.NETFramework.ReferenceAssemblies | cần xác nhận | assembly tham chiếu cho net48 | `windows/src/QZPLAY.csproj` |
| **autodlna** (DLNA, gói kèm AI BOX) | cần chủ dự án bổ sung | cần chủ dự án bổ sung | cần xác nhận | gói DLNA kèm AI BOX (vai trò cụ thể: cần xác nhận) | `setup/install.sh` cài khi loa chưa có AI BOX; [docs/15](15-sao-luu-ai-box.md) |
| **unisound** (gói kèm AI BOX) | cần chủ dự án bổ sung | cần chủ dự án bổ sung | cần xác nhận | gói kèm AI BOX (vai trò cụ thể: cần xác nhận) | `setup/install.sh`; [docs/15](15-sao-luu-ai-box.md) |
| **Google AI Studio / Gemini API** (tuỳ chọn) | Google | https://aistudio.google.com | điều khoản dịch vụ của Google | "Hỏi AI" (`generativelanguage.googleapis.com`) | [docs/14, mục 6](14-khoa-api.md) |
| **Máy chủ kiểu OpenAI** (tuỳ chọn) | tuỳ nhà cung cấp bạn chọn | do bạn chọn | do bạn chọn | "Hỏi AI" theo địa chỉ bạn nhập | [docs/14, mục 6](14-khoa-api.md) |

## Bảng B: Mã và tài nguyên bên khác được dùng hoặc tham khảo

| Tài nguyên | Chỗ dùng trong repo | Nguồn / tác giả | Link | Giấy phép | Ghi chú |
|---|---|---|---|---|---|
| **Material Design Icons** (tên `mdi:...`; đường vẽ SVG nhúng) | `hub/www/icons.js` (`R1_ICON_PATHS`), `card/r1-youtube-card.js` (`mdi:...`), `speaker-page/build_and_install.py` (tải SVG) | dự án Material Design Icons (Templarian và cộng đồng Pictogrammers) | https://github.com/Templarian/MaterialDesign; gói npm `@mdi/svg` (phiên bản 7.4.47 trong script) | Pictogrammers Free License: icon Apache-2.0 (đã kiểm `@mdi/svg`); xem [CREDITS.md](../CREDITS.md) mục C | Script build tải SVG từ jsDelivr, cần Internet trên máy dựng |
| **Hệ số Hilbert allpass** (dịch tần chống hú) | `karaoke/src/com/example/qzplay/r1karaoke/VoiceChain.java` (dòng "hệ số Hilbert allpass của Olli Niemitalo") | Olli Niemitalo (ghi trong chú thích mã) | **cần chủ dự án xác nhận link** (trang http://yehar.com/blog/?p=368 mở được, chưa xác nhận là nguồn) | cần xác nhận | Nếu chép công thức hoặc hằng số nguyên văn, ghi nguồn đầy đủ trong mã |
| **Reverb kiểu Freeverb** (4 comb + 2 allpass, rút gọn) | `karaoke/src/com/example/qzplay/r1karaoke/VoiceChain.java` | Freeverb, tác giả gốc Jezar at Dreampoint | trang mô tả: https://ccrma.stanford.edu/~jos/pasp/Freeverb.html; **cần chủ dự án xác nhận** nguồn mã gốc | cần xác nhận | Chỉ là kiến trúc tham khảo; mã là bản rút gọn |
| **YouTube IFrame Player API** | `card/r1-youtube-card.js` (dòng `iframe_api`), `hub/www/card.js` | Google/YouTube | https://developers.google.com/youtube/iframe_api_reference | điều khoản YouTube API Services | Tải script từ `https://www.youtube.com/iframe_api` khi mở phát trên điện thoại/PC |
| **Ảnh thumbnail và oEmbed YouTube** | `card/r1-youtube-card.js`, `hub/www/card.js` (`i.ytimg.com`, `youtube.com/oembed`, `youtube-nocookie.com`) | Google/YouTube | https://developers.google.com/youtube | điều khoản YouTube | Chỉ đọc ảnh và tiêu đề qua URL công khai |
| **Gemini `generativelanguage` API** | `hub/hub.py` (hàm gọi Gemini) | Google | https://aistudio.google.com | điều khoản Google | Cần khoá của bạn ([docs/14, mục 6](14-khoa-api.md)) |
| **WebView2 download link** (`go.microsoft.com/fwlink`) | `windows/src/MainForm.cs` (mở trang tải runtime) | Microsoft | https://developer.microsoft.com/microsoft-edge/webview2/ | điều khoản Microsoft | Chỉ mở trình duyệt, không tải về trong mã |

Bảng ghi nguồn đầy đủ hơn, kèm mục các lo ngại tương thích GPL-3.0: [CREDITS.md](../CREDITS.md).

## Những thứ KHÔNG có trong repo (chủ ý)

- APK của nhà cung cấp AI BOX (kể cả `PlayMusicR1.apk` gốc, `autodlna.apk`, `unisound.apk`, `ai-box-plus-5-2-0.apk`).
- Khoá ký, mật khẩu, token, webhook id, `.env`. Xem [docs/14](14-khoa-api.md).
- Model và trọng số giọng nói.
- File ghi âm, log, dữ liệu gia đình, ảnh chụp màn hình có thông tin cá nhân.
- Mã sao chép từ VBot hoặc TriTue. Chỉ có glue code của QZPLAY gọi tới các dịch vụ đó qua HTTP/WebSocket.
- Preset âm thanh: bản này KHÔNG chứa preset lấy từ VBot Client (đã bỏ vì kho VBot không có giấy phép). Chỉ có 2 preset tự làm "Đầm vừa", "Cân bằng".

Nếu bạn muốn dùng lại các phần trên, làm theo giấy phép và hướng dẫn của từng dự án. Muốn sao lưu gói của loa **chính mình**, xem [docs/15](15-sao-luu-ai-box.md).

## Việc chủ dự án cần bổ sung

- Tác giả, link gốc và giấy phép của **AI BOX**, **VBot**, **autodlna**, **unisound** và tích hợp **phicomm_r1**.
- Tác giả và giấy phép của giọng đọc tiếng Việt đang dùng.
- Giấy phép và link chính thức của các mục ghi "cần xác nhận" ở Bảng B và trong [CREDITS.md](../CREDITS.md) mục C (hệ số Hilbert, Freeverb, công thức RBJ, tích hợp `phicomm_r1`).
