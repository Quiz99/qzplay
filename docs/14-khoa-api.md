# 14. Khoá, mật khẩu và token: cái nào cần, lấy ở đâu, điền vào đâu

Trang này liệt kê **mọi** khoá, mật khẩu và token mà mã QZPLAY đọc hoặc sinh ra. Mỗi mục ghi rõ: dùng để làm gì, bắt buộc hay tuỳ chọn (thiếu thì tính năng nào tắt), lấy ở đâu, điền vào biến nào, khởi động lại gì, lệnh kiểm tra và lưu ý bảo mật.

Nguyên tắc chung: **không** ghi bí mật vào mã nguồn, không commit `.env`, không gửi bí mật qua ảnh chụp hay log.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `CHANGE_ME_MQTT_PASSWORD` | mật khẩu MQTT dài ngẫu nhiên | `python3 -c "import secrets; print(secrets.token_urlsafe(24))"` |
| `CHANGE_ME_ADMIN_PASSWORD` | mật khẩu trang quản trị | như trên |
| `CHANGE_ME_TRITUE_TOKEN` | token mà máy phát TriTue yêu cầu | cấu hình của chính TriTue (xem mục 5) |
| `r1-playmusic-0123456789abcdef` | id webhook do bạn đặt trong Home Assistant | tự đặt, 16 ký tự hex là đủ |
| `r1_xxxxxxxxxxxx` | id loa (`r1_` + 12 ký tự hex của MAC Wi-Fi loa) | xem [docs/04](04-cai-loa.md) |
| `https://r1.example.com` | địa chỉ HTTPS hub | [docs/13](13-truy-cap-tu-xa.md) |

## Bảng tổng hợp

| # | Tên | Bắt buộc? | Nằm ở đâu | Thiếu thì sao |
|---|---|---|---|---|
| 1 | `MQTT_USER` / `MQTT_PASS` | **Bắt buộc** | `.env` | Hub không khởi động (`KeyError`) |
| 2 | `ADMIN_PASS` | Nên có | `.env` (đổi được trong `/admin`) | Trang quản trị không mở |
| 3 | Mật khẩu MQTT từng loa | Tự sinh | hub tạo khi ghép loa; `mosquitto/config/passwd` | Loa không kết nối được |
| 4 | `HA_WEBHOOK`, `HA_WEBHOOK_SPEAKER` | Tuỳ chọn | `.env`; trên loa `data/ha.webhook` | YouTube không đi qua Home Assistant |
| 5 | `TRITUE_URL`, `TRITUE_TOKEN` | Tuỳ chọn (cần cho YouTube) | `.env` | YouTube qua hub không phát được |
| 6 | Khoá Gemini hoặc máy chủ kiểu OpenAI | Tuỳ chọn | trang `/admin/ai`, lưu trong `hub/data/ai.json` | "Hỏi AI" tắt |
| 7 | `TTS_HOST`, `TTS_PORT`, `TTS_VOICE` | Tuỳ chọn (không có khoá) | `.env` | Không có giọng đọc Wyoming |
| 8 | Tài khoản Cloudflare và file tunnel | Tuỳ chọn (cho truy cập từ xa) | `~/.cloudflared/` trên máy chủ | Không truy cập từ xa được |
| 9 | Khoá ký APK (`r1.jks`, `pass.txt`) | Bắt buộc khi build app | `android/keystore/` (tự sinh) | Không build được APK có chữ ký |
| 10 | Khoá ký Windows | Tuỳ chọn | ngoài repo | Windows cảnh báo SmartScreen |
| 11 | SSH tới máy chủ | Tuỳ chọn (script dựng gói) | `~/.ssh/` của bạn | Không tự đẩy được gói cài lên máy chủ |
| 12 | Bí mật khách trên loa (`data/secret`) | Tự sinh trên loa | loa, `/sdcard/playmusic/data/secret` | Không cần làm gì |
| 13 | Mã ghép điện thoại và token ghép | Tự sinh khi ghép | `hub/data/hub.json` (chỉ lưu SHA-256) | Phải ghép lại |

---

## 1. `MQTT_USER` và `MQTT_PASS`: tài khoản hub trên Mosquitto

- **Dùng để:** hub đăng nhập vào Mosquitto (tài khoản `r1hub`, quyền đọc/ghi `r1/#`).
- **Bắt buộc:** có. `hub/hub.py` đọc bằng `os.environ["MQTT_USER"]` và `os.environ["MQTT_PASS"]`; thiếu là hub thoát ngay.
- **Lấy ở đâu:** tự đặt. Dùng chuỗi dài, ví dụ 24 ký tự ngẫu nhiên.
- **Điền vào:**
  - `.env`: `MQTT_USER=r1hub`, `MQTT_PASS=<mật khẩu>`.
  - `mosquitto/config/passwd`: tạo bằng script, không sửa tay:
    ```sh
    sh scripts/tao-mat-khau-mqtt.sh r1hub "mật-khẩu-của-bạn"
    ```
- **Khởi động lại:** `docker compose restart mosquitto` rồi `docker compose up -d hub`.
- **Kiểm tra:**
  ```sh
  docker compose logs --tail=20 hub | grep -i keyerror || echo "không có KeyError"
  docker compose exec mosquitto mosquitto_sub -h 127.0.0.1 -p 1883 -u r1hub -P 'mật-khẩu-của-bạn' -t 'r1/#' -W 3; echo "mã thoát=$?"
  ```
  Mong đợi: dòng đầu in `không có KeyError`; lệnh thứ hai **không** in `not authorised`. Khi không có tin nhắn nào, lệnh tự kết thúc sau 3 giây (mã thoát khác 0 là bình thường).
- **Lưu ý:** mật khẩu này nằm trong `.env` và `passwd`. Cả hai đều nằm trong `.gitignore`.
- **Nếu lộ:** tạo mật khẩu mới, chạy lại `tao-mat-khau-mqtt.sh`, sửa `.env`, khởi động lại hai container. Loa đang ghép sẽ phải ghép lại (hub cấp mật khẩu mới qua `/api/provision`).

## 2. `ADMIN_PASS`: mật khẩu trang quản trị `/admin`

- **Dùng để:** đăng nhập trang quản trị (ghép loa, đổi mật khẩu, cấu hình Hỏi AI). Đăng nhập kiểu HTTP Basic, tên người dùng tuỳ ý.
- **Bắt buộc:** không bắt buộc về kỹ thuật, nhưng nếu để trống thì `/admin` trả 404 (không mở). Nên đặt.
- **Lấy ở đâu:** tự đặt, ít nhất 24 ký tự.
- **Điền vào:** `.env`: `ADMIN_PASS=<mật khẩu>`.
- **Đổi sau khi cài:** đăng nhập `/admin` và đổi ở đó. Hub lưu bản băm scrypt trong `hub/data/admin.json` (quyền 600). Nếu quên, xoá `hub/data/admin.json`: khi đó mật khẩu quay về `ADMIN_PASS`.
- **Khởi động lại:** `docker compose up -d hub`.
- **Kiểm tra:**
  ```sh
  curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.50:8102/admin
  ```
  Mong đợi: `401` (chưa đăng nhập). Chạy từ **mạng nhà**; qua Cloudflare Tunnel sẽ ra `404`, đó là đúng.
- **Lưu ý:** sau nhiều lần nhập sai, hub tạm khoá thử trong 10 phút (`hub/hub.py`, hàm `admin_only`).

## 3. Mật khẩu MQTT của từng loa (tự sinh)

- **Dùng để:** mỗi loa có một tài khoản Mosquitto riêng, tên là id loa (`r1_<12 hex>`), chỉ được đọc/ghi topic `r1/<id>/...` (ACL `pattern readwrite r1/%u/#`).
- **Bắt buộc:** không cần bạn tạo. Hub sinh khi loa xin qua `GET /api/provision?mac=...` (chỉ trong mạng nhà, tối đa 10 lần/giờ mỗi IP).
- **Nơi lưu:** hàng đợi `hub/data/provision/*.line` chỉ chứa hash `$7$` (PBKDF2) để `r1-provision` ghi vào `passwd`. Bản rõ được trả về loa đúng một lần và nằm trong cấu hình R1 Link trên loa.
- **Hệ thống cần có:** dịch vụ `r1-provision` trên máy chủ để ghi tài khoản vào `passwd` (docs/03, bước 6).
- **Nếu lộ:** xoá tài khoản loa trong `passwd` và ghép lại loa.

## 4. `HA_WEBHOOK` và `HA_WEBHOOK_SPEAKER`: webhook phát YouTube qua Home Assistant

- **Dùng để:** cho phép loa gửi yêu cầu YouTube tới một automation của Home Assistant. Automation đó gọi TriTue và phát lên loa qua DLNA.
- **Bắt buộc:** không. Không có thì YouTube vẫn đi qua hub và R1 Link, chỉ không đi qua HA.
- **Lấy ở đâu:** trong Home Assistant, tạo automation có trigger **Webhook**, đặt id tự chọn (ví dụ `r1-playmusic-0123456789abcdef`), bật `local_only: true`. Chi tiết: [docs/07, mục 7.3](07-home-assistant.md).
- **Điền vào:**
  - `.env`: `HA_WEBHOOK=r1-playmusic-0123456789abcdef` (chỉ id, **không** phải URL) và `HA_WEBHOOK_SPEAKER=r1_xxxxxxxxxxxx` (id loa được phép nhận webhook này).
  - Khi cài loa, hub trả id này trong `/api/provision` (chỉ cho đúng loa đó). Trên loa, id được lưu tại `data/ha.webhook`, ngoài web root.
- **Khởi động lại:** `docker compose up -d hub`; cài lại loa để loa nhận id (docs/04).
- **Kiểm tra:** từ mạng nhà, gọi thử webhook:
  ```sh
  curl -s -o /dev/null -w '%{http_code}\n' -X POST http://192.168.1.50:8123/api/webhook/r1-playmusic-0123456789abcdef
  ```
  Mong đợi: `200`. Automation phải có `local_only: true`, nên chỉ gọi được từ LAN.
- **Lưu ý:** id webhook hoạt động như mật khẩu. Ai biết id và ở cùng mạng có thể kích hoạt automation. Đổi id khi nghi lộ: đổi trong automation và trong `.env`, rồi cài lại loa.

## 5. `TRITUE_URL` và `TRITUE_TOKEN`: máy phát YouTube TriTue

- **Dùng để:** hub gọi `POST {TRITUE_URL}/api/integration/stream` để lấy luồng âm thanh của video. Hub gửi kèm `Authorization: Bearer <TRITUE_TOKEN>` (xem `tritue_stream` trong `hub/hub.py`).
- **Bắt buộc:** cần cho YouTube qua hub. Không dùng YouTube thì bỏ qua.
- **Lấy ở đâu:** `TRITUE_URL` là địa chỉ máy đang chạy TriTue (ví dụ `http://192.168.1.50:8099`). `TRITUE_TOKEN` là token **TriTue** đang yêu cầu. Nơi đặt và cách tạo token phụ thuộc phiên bản TriTue: xem `https://github.com/TriTue2011/youtube`. **Cần xác nhận** tên cấu hình chính xác trong bản TriTue bạn cài.
- **Điền vào:** `.env`: `TRITUE_URL=http://192.168.1.50:8099`, `TRITUE_TOKEN=<token>`.
- **Khởi động lại:** `docker compose up -d hub`.
- **Kiểm tra:**
  ```sh
  curl -s -X POST http://192.168.1.50:8099/api/integration/stream \
    -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
    -d '{"source":"youtube","target":"dQw4w9WgXcQ"}' | head -c 200
  ```
  Mong đợi: JSON có trường `stream_url`. Nếu `401`/`403`, token không khớp với TriTue.
- **Lưu ý:** không đưa token vào repo; `.env.example` chỉ có `CHANGE_ME_TRITUE_TOKEN`. Khi nghi lộ, đổi token trong TriTue rồi cập nhật `.env`.

## 6. Khoá AI cho "Hỏi AI" (Gemini hoặc máy chủ kiểu OpenAI)

- **Dùng để:** trả lời câu hỏi và tóm tắt video. Hub gọi API qua `api_brain` / `ai_conf` (`hub/hub.py`).
- **Bắt buộc:** không. Thiếu khoá thì "Hỏi AI" không hoạt động.
- **Không nằm trong `.env`.** Khoá được nhập trong trang admin `/admin/ai` và lưu trong `hub/data/ai.json` (quyền 600).
- **Lấy khoá Gemini:** đăng nhập Google AI Studio `https://aistudio.google.com`, mục tạo **API key**. Dùng khoá cá nhân của bạn, không chia sẻ.
- **Loại kiểu:**
  - `gemini` (mặc định): nhập khoá; model mặc định `gemini-flash-latest`; xem được video.
  - `openai` (máy chủ kiểu OpenAI): nhập khoá **và** địa chỉ bắt đầu bằng `http://` hoặc `https://`; chỉ xử lý chữ. **Cần xác nhận** định dạng địa chỉ với máy chủ bạn dùng.
- **Giới hạn chống lạm dụng:** `per_device` (mặc định 30 lượt/máy/ngày) và `per_day` (mặc định 300 lượt/ngày), chỉnh trong `/admin/ai`.
- **Điền vào:** trang `/admin/ai` → chọn loại → dán khoá → lưu. Không cần khởi động lại.
- **Kiểm tra:** mở app điện thoại, chọn video, hỏi "tóm tắt video này". Nếu trả lời được, khoá đúng. Nếu báo chưa cấu hình, kiểm tra lại trang `/admin/ai`. Xem log: `docker compose logs --tail=50 hub`.
- **Lưu ý:** khoá trong `ai.json` không được commit (đã có trong `.gitignore` vì nằm trong `hub/data/`). Nếu lộ, thu hồi khoá trong Google AI Studio và tạo khoá mới.

## 7. `TTS_HOST`, `TTS_PORT`, `TTS_VOICE`: giọng đọc Wyoming (không có khoá)

- **Dùng để:** hub nói chuyện với máy chủ Wyoming (giao thức TCP) để đọc văn bản thành tiếng (`tts_wav` trong `hub/hub.py`).
- **Bắt buộc:** không. Không dùng thì để trống hoặc để mặc định (`127.0.0.1:10300`).
- **Không có khoá.** Giọng đọc (model) không kèm trong repo; bạn cài máy chủ Wyoming theo dự án của tác giả.
- **Điền vào:** `.env`: `TTS_HOST=192.168.1.50`, `TTS_PORT=10300`, `TTS_VOICE=<tên giọng>`. Mặc định `TTS_VOICE` trong mã là `ngoc-huyen-moi`; đổi theo giọng bạn cài.
- **Lưu ý:** **không** dùng giọng đọc đám mây có khoá (Viettel, FPT...) trong mã. Repo không có tích hợp đó. **Cần xác nhận** hành vi khi máy chủ Wyoming tắt (hub có giới hạn thời gian kết nối 5 giây).

## 8. Cloudflare: tài khoản và file tunnel

- **Dùng để:** cho phép truy cập hub và kênh MQTT từ Internet ([docs/13](13-truy-cap-tu-xa.md)). **Hub không gọi API Cloudflare và không có token Cloudflare trong code.**
- **Bắt buộc:** không, chỉ khi dùng truy cập từ xa.
- **Lấy ở đâu:** đăng ký tài khoản Cloudflare, thêm tên miền, rồi chạy `cloudflared tunnel login` và `cloudflared tunnel create`.
- **File bí mật:** `~/.cloudflared/cert.pem` và `~/.cloudflared/<UUID>.json`. Ai có hai file này có thể chạy tunnel của bạn.
- **Điền vào:** `/etc/cloudflared/config.yml` (đường dẫn file `credentials-file`).
- **Kiểm tra:** `sudo systemctl status cloudflared --no-pager` và `curl -s -o /dev/null -w '%{http_code}\n' https://r1.example.com/`.
- **Lưu ý:** `chmod 600` cho hai file. Không copy sang máy khác mà không cần thiết. Nếu nghi lộ: `cloudflared tunnel delete qzplay`, rồi tạo tunnel mới (**cần xác nhận** thao tác xoá trên bản cloudflared bạn dùng).

## 9. Khoá ký APK (`android/keystore/r1.jks`, `pass.txt`)

- **Dùng để:** ký APK điện thoại và R1 Link. Android chỉ cho cập nhật app nếu chữ ký khớp.
- **Bắt buộc:** khi build app. Lần đầu chạy `android/build_apk.py`, script tự tạo `r1.jks` (RSA 2048, alias `r1`, hạn 10 000 ngày) và `pass.txt` (mật khẩu ngẫu nhiên).
- **Thư mục:** `android/keystore/` (trong `.gitignore`).
- **Lưu ý:** **mất khoá = không cập nhật được app đã cài**. Sao lưu `r1.jks` và `pass.txt` ra ngoài repo, ở nơi an toàn. Không chia sẻ khoá của mình cho người khác. Nếu lộ, tạo khoá mới: mọi người phải cài lại.
- **Kiểm tra:** `apksigner verify --print-certs android/dist/PlayMusicR1.apk` (đường dẫn `apksigner` nằm trong build-tools 34.0.0).

## 10. Khoá ký Windows (tuỳ chọn, ngoài repo)

- **Dùng để:** ký `QZPLAY.exe` để giảm cảnh báo SmartScreen.
- **Bắt buộc:** không.
- **Lấy ở đâu:** chứng chỉ code-signing của riêng bạn (mua từ nhà cung cấp chứng chỉ). **Repo không có khoá này**, và không được commit chứng chỉ.
- **Điền vào:** dòng lệnh `signtool sign ...` của bạn, chạy ngoài repo. **Cần xác nhận** quy trình ký khi bạn dựng bản Windows (`build_win.py` chưa có trong repo).

## 11. SSH tới máy chủ (tuỳ chọn)

- **Dùng để:** `setup/build_setup.py` và `karaoke/build_lib.sh` đẩy file lên máy chủ hub bằng `scp`/`ssh`. `speaker-page/build_and_install.py` đọc id webhook qua SSH (`QZPLAY_SSH_HOST`).
- **Bắt buộc:** không; chỉ khi dùng các script đó.
- **Cách làm:** dùng **khoá SSH** (không đặt mật khẩu trong script). Đặt biến môi trường khi chạy:
  ```sh
  export QZPLAY_SSH=myuser@192.168.1.50
  export QZPLAY_SETUP_DIR=/opt/qzplay/hub/data/setup
  ```
- **Kiểm tra:** `ssh myuser@192.168.1.50 'echo ok'` phải in `ok` mà không hỏi mật khẩu.

## 12. Bí mật khách trên loa (`data/secret`), tự sinh

- **Dùng để:** ký vé khách của trang Play Media trên loa (`speaker-page/api.sh`, hàm `secret`).
- **Bắt buộc:** không cần làm gì. Loa tự tạo file khi cần (chuỗi hex ngẫu nhiên).
- **Lưu ý:** không copy file này ra ngoài loa.

## 13. Mã ghép điện thoại và token ghép

- **Dùng để:** ghép điện thoại/PC với hub để điều khiển từ xa.
- **Cách hoạt động:** loa hiển thị mã 6 số (đọc trong mạng nhà qua `http://192.168.1.60:8095/pair`). Điện thoại gửi mã, hub trả **token dài hạn**. Hub chỉ lưu **SHA-256** của token trong `hub/data/hub.json`.
- **Bắt buộc:** không; tự sinh khi ghép.
- **Thu hồi một điện thoại:** xoá mục tương ứng trong `hub/data/hub.json`, rồi ghép lại (docs/09).

---

## Kiểm tra toàn bộ trước khi dùng

```sh
# Tất cả bí mật trong .env có giá trị mẫu không?
grep -n 'CHANGE_ME' .env && echo "CÒN GIÁ TRỊ MẪU, hãy đổi" || echo "không còn CHANGE_ME"

# Repo không chứa khoá hay file bí mật
sh scripts/kiem-tra-bi-mat.sh
```

Mong đợi: dòng thứ hai in `không còn CHANGE_ME`; script quét in `OK`.

## Quy tắc chung

1. `.env`, `passwd`, `acl`, `hub/data/`, `mosquitto/config/passwd`, `android/keystore/` đều nằm trong `.gitignore`. Trước mỗi lần commit, chạy `sh scripts/kiem-tra-bi-mat.sh`.
2. Không dán bí mật vào ảnh chụp màn hình, log hay câu hỏi trên diễn đàn. Che giá trị trước khi gửi (docs/10).
3. Mỗi khoá nên có một người quản lý. Ghi lại ngày đổi khoá.
4. Khi nghi lộ: đổi khoá ở nơi cấp, cập nhật `.env` hoặc trang admin, khởi động lại dịch vụ liên quan, và xem lại mục "Nếu nghi lộ" trong [docs/09](09-bao-mat.md).
