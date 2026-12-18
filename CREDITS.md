# Ghi nguồn và công nhận tác giả (CREDITS)

QZPLAY được phát hành theo **GPL-3.0-or-later** (xem [LICENSE](LICENSE)), tác giả **QZAI**.

File này ghi nguồn của mã, dữ liệu và thư viện mà QZPLAY **chuyển đổi, tham khảo hoặc đóng gói kèm**. Phần bên thứ ba **không được kèm** (AI BOX, VBot, TriTue, Home Assistant, giọng đọc, APK của nhà cung cấp...) nằm trong [docs/12-ben-thu-ba.md](docs/12-ben-thu-ba.md).

Quy ước:
- **Đã kiểm** nghĩa là link mở được và giấy phép đã đối chiếu trên GitHub API, npm hoặc file LICENSE của kho (kiểm ngày 2026-12-18).
- **Cần chủ dự án xác nhận** nghĩa là chưa kiểm được nguồn hoặc giấy phép. Không tự điền link đoán.

## A. Dữ liệu và thuật toán chuyển đổi hoặc tham khảo

| Phần của QZPLAY | Chỗ trong repo | Nguồn / tác giả | Link | Giấy phép | Ghi chú |
|---|---|---|---|---|---|
| Tham khảo khả năng tương thích thực thể/nút của VBot Client (tên thực thể HA, nút khởi động lại) — không chép mã, không chép preset | `card/r1-youtube-card.js` | Dự án **VBot Client** (tác giả marion001) | https://github.com/marion001/VBot_Offline | Không thấy giấy phép trong kho | Chỉ tương thích giao tiếp. 7 preset âm thanh từng chuyển từ VBot **đã được bỏ khỏi bản này**; chỉ còn 2 preset tự làm ("Đầm vừa", "Cân bằng"). |
| Hệ số Hilbert allpass (dịch tần chống hú) | `karaoke/src/com/example/qzplay/r1karaoke/VoiceChain.java` (`AntiHowl`) | Olli Niemitalo (ghi trong chú thích mã) | http://yehar.com/blog/?p=368 (trang tồn tại; **cần chủ dự án xác nhận** đây đúng nguồn của hệ số) | cần xác nhận | Chỉ dùng công thức/hằng số, không chép mã. |
| Reverb kiểu Freeverb (4 comb + 2 allpass, bản rút gọn) | `karaoke/src/com/example/qzplay/r1karaoke/VoiceChain.java` | Freeverb, tác giả gốc Jezar at Dreampoint (theo nguồn người dùng cung cấp) | Trang mô tả tham khảo: https://ccrma.stanford.edu/~jos/pasp/Freeverb.html. **Cần chủ dự án xác nhận** nguồn mã gốc và giấy phép | cần xác nhận | Kiến trúc tham khảo, mã là bản viết lại rút gọn. |
| Bộ lọc bậc hai (công thức RBJ, lọc thấp/cao/peaking/notch) | `karaoke/src/com/example/qzplay/r1karaoke/VoiceChain.java` (`Biquad`) | Robert Bristow-Johnson, "Audio EQ Cookbook" | **Cần chủ dự án xác nhận link** (trang W3C không trả về cho kiểm tự động) | cần xác nhận | Chú thích mã ghi "công thức RBJ". |
| Cách điều khiển vòng LED và proxy tích hợp `phicomm_r1` | `homeassistant/websocket_proxy.py`, `homeassistant/r1link_follow.py`, `card/r1-youtube-card.js` | Tích hợp Home Assistant `phicomm_r1` | **Cần chủ dự án xác nhận** (không tìm thấy link và tác giả trong mã) | cần xác nhận | Trong mã không có chú thích nguồn cho vòng LED; cần ghi rõ nếu có chép từ tích hợp này. |

## B. Thư viện và tài nguyên đóng gói kèm hoặc dùng khi build

| Thành phần | Nơi dùng trong repo | Tác giả / tổ chức | Link | Giấy phép | Ghi chú |
|---|---|---|---|---|---|
| **Material Design Icons** (SVG nhúng dưới dạng đường vẽ) | `hub/www/icons.js`, `speaker-page/icons.js` (sinh bởi `speaker-page/build_and_install.py`, gói `@mdi/svg` 7.4.47) | Pictogrammers (dự án Material Design Icons, khởi đầu bởi Templarian) | https://github.com/Templarian/MaterialDesign (đã kiểm); https://materialdesignicons.com/ (đã kiểm); npm `@mdi/svg` (đã kiểm) | **Pictogrammers Free License**: icon phân phối theo **Apache-2.0** hoặc giấy phép riêng của từng icon; `@mdi/svg` khai báo Apache-2.0 | Giữ thông báo bản quyền và giấy phép Apache-2.0 khi phát hành lại. Cần xác nhận từng icon nếu có icon không thuộc Apache-2.0 (xem mục C). |
| Aiohttp | `hub/Dockerfile`, `hub/hub.py` | aio-libs | https://github.com/aio-libs/aiohttp (đã kiểm) | Apache-2.0 (đã kiểm) | Cài qua pip khi build image hub. |
| yt-dlp | `hub/Dockerfile`, `hub/hub.py` | yt-dlp | https://github.com/yt-dlp/yt-dlp (đã kiểm) | Unlicense (đã kiểm) | Cài qua pip. |
| requests | `homeassistant/hoi_ai.py`, `speaker-page/build_and_install.py` | Python Software Foundation / psf | https://github.com/psf/requests (đã kiểm) | Apache-2.0 (đã kiểm) | Thư viện Python, không kèm mã. |
| websockets | `homeassistant/websocket_proxy.py`, `speaker-page/day_app.py` | python-websockets | https://github.com/python-websockets/websockets (đã kiểm) | BSD-3-Clause (đã kiểm) | Thư viện Python. |
| Pillow | `android/icon/ve_icon.py` (vẽ icon app) | python-pillow | https://github.com/python-pillow/Pillow (đã kiểm) | Giấy phép kiểu HPND/PIL (đọc LICENSE của kho; GitHub không gán SPDX) | Chỉ dùng khi dựng icon, không kèm trong sản phẩm. |
| Home Assistant (thư viện `homeassistant.*` import trong `homeassistant/`) | `homeassistant/*.py` | Open Home Foundation / dự án Home Assistant | https://github.com/home-assistant/core (đã kiểm) | Apache-2.0 (đã kiểm) | Không kèm mã HA trong repo. |
| Wyoming (giao thức giọng đọc, tuỳ chọn) | `hub/hub.py` (giọng đọc qua `TTS_HOST`) | Open Home Foundation | https://github.com/OHF-Voice/wyoming (đã kiểm) | MIT (đã kiểm) | Không kèm mã. |
| Android SDK, NDK, OpenSL ES (`SLES/*.h`) | `android/build_apk.py`, `karaoke/jni/fast.c`, `karaoke/build_lib.sh` | Google | https://developer.android.com/ndk | Điều khoản của Google (cần xác nhận) | Chỉ dùng khi build, không kèm trong repo. |
| .NET SDK (net48), WinForms | `windows/src/QZPLAY.csproj` | Microsoft / .NET Foundation | https://dotnet.microsoft.com | MIT (theo gói cài) | Chỉ dùng khi build. |
| Microsoft.Web.WebView2 (NuGet 1.0.2535.41) | `windows/src/QZPLAY.csproj` | Microsoft | https://www.nuget.org/packages/Microsoft.Web.WebView2 (đã kiểm, có liên kết giấy phép) | Điều khoản Microsoft (**cần xác nhận**) | **Xem mục C**: exe nhúng DLL của Microsoft. |
| Microsoft.NETFramework.ReferenceAssemblies (NuGet 1.0.3) | `windows/src/QZPLAY.csproj` (`PrivateAssets=all`, chỉ khi build) | Microsoft | https://www.nuget.org/packages/Microsoft.NETFramework.ReferenceAssemblies (đã kiểm) | Điều khoản Microsoft (cần xác nhận) | Chỉ dùng khi biên dịch. |
| YouTube IFrame Player API | `card/r1-youtube-card.js` (tải `https://www.youtube.com/iframe_api`) | Google / YouTube | https://developers.google.com/youtube/iframe_api_reference (đã kiểm) | Điều khoản YouTube API Services | Tải script khi mở phát trên điện thoại/PC. |

Thư viện đóng gói kèm bên trong APK/exe: QZPLAY nhúng **WebView2 DLL** (mục C) và **icon MDI** (đường vẽ SVG). Không có thư viện nào khác được nhúng trong repo.

## C. Mục cần xác nhận và lo ngại tương thích GPL-3.0

Các mục dưới đây **không tự quyết** trong file này; chủ dự án cần xem trước khi phát hành:

1. **Preset âm thanh VBot — ĐÃ XỬ LÝ:** kho VBot_Offline không có file LICENSE nên 7 preset chuyển từ VBot Client đã được bỏ khỏi bản công khai. Thẻ chỉ giữ 2 preset do QZAI tự đề xuất ("Đầm vừa", "Cân bằng"). Ai muốn thêm preset xin đóng góp preset tự đo/nghe của mình.
2. **WebView2 (Microsoft)**: `windows/src/QZPLAY.csproj` nhúng `Microsoft.Web.WebView2.Core.dll`, `WinForms.dll` và `WebView2Loader.dll` (x64/x86/arm64) vào exe. Đây là phân phối lại binary của Microsoft trong một chương trình GPL-3.0. **Cần xác nhận** điều khoản WebView2 có cho phép việc này; nếu không, cần đổi sang cách tải runtime riêng.
3. **rubberband (GPL-2.0, không có "or later")**: không kèm mã trong repo, chỉ dùng qua gói Debian trong image hub. Đây là chương trình riêng, nên không gộp vào một bản phân phối GPL-3.0. Không được đưa rubberband vào cùng binary.
4. **FFmpeg** (LGPL-2.1+ hoặc GPL tuỳ cách build): dùng như chương trình ngoài qua gói Debian. Không kèm mã. Cần xác nhận nếu sau này đóng gói FFmpeg vào sản phẩm.
5. **Material Design Icons**: Pictogrammers Free License. Icon Apache-2.0 tương thích với GPL-3.0 khi giữ thông báo. Icon theo giấy phép riêng cần kiểm từng icon (danh sách icon dùng nằm trong `speaker-page/build_and_install.py`, mục `names`).
6. **Hệ số Hilbert (Olli Niemitalo), Freeverb (Jezar), công thức RBJ**: là thuật toán và công thức. Mã trong repo là bản viết lại, không chép nguyên văn từ nguồn đã kiểm. Chủ dự án cần xác nhận link và giấy phép gốc để ghi chính xác.
7. **Tích hợp `phicomm_r1` cho Home Assistant** và **vòng LED**: chưa có nguồn và giấy phép trong mã. Cần xác nhận trước khi nói rằng code này được "tham khảo".
8. **Giọng đọc Wyoming tiếng Việt** và các gói AI BOX (autodlna, unisound, firmware loa): không kèm trong repo; giấy phép do nhà cung cấp.
9. **Mosquitto** (EPL-2.0 OR BSD-3-Clause, đã kiểm `LICENSE.txt`): chỉ dùng image Docker, không kèm mã. Không kèm trong repo.

## D. Tác giả QZPLAY

- Tác giả và chủ bản quyền: **QZAI**.
- Giấy phép: GPL-3.0-or-later. Xem [LICENSE](LICENSE).
- Miễn trừ trách nhiệm: [DISCLAIMER.md](DISCLAIMER.md).
