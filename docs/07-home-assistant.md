# 7. Tích hợp Home Assistant

Home Assistant (HA) là tuỳ chọn. Có ba phần: **thẻ giao diện** (card), **WebSocket proxy** (để thẻ nói chuyện với loa khi mở HA qua HTTPS), và **automation/webhook** để phát YouTube qua HA.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Thay ở đâu | Lấy ở đâu |
|---|---|---|---|
| `192.168.1.50:8123` | địa chỉ HA của bạn | trình duyệt | HA đang chạy trên máy nào, cổng mặc định 8123 |
| `r1.example.com` | tên miền hub | cấu hình thẻ: `hub: https://r1.example.com` (và `hub_lan: http://192.168.1.50:8102`) | [docs/13](13-truy-cap-tu-xa.md) |
| `/local/r1-youtube-card.js?v=1` | đường dẫn tài nguyên trong HA | Cài đặt → Bảng điều khiển → Tài nguyên | bạn tự đặt |
| `r1-playmusic-0123456789abcdef` | id webhook bạn tự đặt | automation trong HA và `.env` (`HA_WEBHOOK`) | tự đặt, 16 ký tự hex |
| `media_player.loa_r1_vi_du` | thực thể media_player DLNA của loa | automation (thay `YOUR_DLNA_SPEAKER`) | HA → Cài đặt → Thiết bị & dịch vụ → Thực thể |
| `r1_xxxxxxxxxxxx` | id loa | `.env` (`HA_WEBHOOK_SPEAKER`) | [docs/04](04-cai-loa.md) |

## 7.1. Thẻ giao diện `r1-youtube-card`

**Cách nhanh nhất: cài qua HACS.** HACS (từ HA 2026.11 là mục Marketplace) → ⋮ → Custom repositories → dán `https://github.com/Quiz99/qzplay-card`, loại **Dashboard** → Download. Rồi thêm thẻ:

```yaml
type: custom:qzplay-card
aibox: 192.168.1.60
hub: https://r1.example.com
hub_lan: http://192.168.1.50:8102
```

Chi tiết tuỳ chọn: README của [qzplay-card](https://github.com/Quiz99/qzplay-card). Cài qua HACS thì **không sửa file thẻ**; địa chỉ hub khai báo trong cấu hình thẻ như trên. Cách cài tay bên dưới vẫn dùng được (tên thẻ cũ `custom:r1-youtube-card` vẫn chạy).


File: `card/r1-youtube-card.js` (cùng nội dung với `hub/www/card.js`; đồng bộ bằng `sh scripts/dong-bo-card.sh`).

1. Chép file vào thư mục `www` của HA. Trên máy chủ HA (ví dụ qua SSH hoặc Samba):
   ```sh
   cp card/r1-youtube-card.js /config/www/r1-youtube-card.js
   ```
   Trong HA OS hoặc Supervised, `/config/www` xuất hiện dưới đường dẫn `/local/`.
2. Khai báo tài nguyên: **Cài đặt → Bảng điều khiển → Tài nguyên** (Settings → Dashboards → Resources) → **Thêm tài nguyên**:
   - URL: `/local/r1-youtube-card.js?v=1`
   - Loại: **Mô-đun JavaScript** (JavaScript module)

   Tăng số `v` mỗi lần cập nhật file để trình duyệt tải lại.
3. Thêm thẻ vào bảng điều khiển (chế độ YAML):
   ```yaml
   type: custom:r1-youtube-card
   ```
   Thẻ đọc các thực thể media_player của loa theo quy tắc tên trong hằng `R1_PRE`/`R1_SUF` đầu file. **Các hằng này là tên thực thể của tích hợp VBot**. Nếu thực thể của bạn đặt tên khác, sửa hai hằng đó.

Thẻ cũng gọi hub (`R1_HUB`, thay `YOUR_DOMAIN` bằng `r1.example.com`) cho danh bạ loa, "Hỏi AI" và điều khiển từ xa.

**Kiểm tra bước này đã đúng:**

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.50:8123/local/r1-youtube-card.js
```

Mong đợi: `200` (file đã nằm đúng chỗ). Trong HA, mở bảng điều khiển đã thêm thẻ: thẻ hiển thị, không báo "Custom element doesn't exist". Nếu báo lỗi, tải lại trang bằng Ctrl+F5 và kiểm tra lại mục Tài nguyên.

## 7.2. WebSocket proxy (`homeassistant/websocket_proxy.py`)

File đăng ký hai endpoint để trình duyệt mở HA bằng HTTPS vẫn kết nối được tới loa trong LAN:

- `/api/r1/ws?ip=<ip-loa>[&port=8082]` → AI BOX (mặc định 8082)
- `/api/r1/spk?ip=<ip-loa>[&port=8080]` → shell/điều khiển loa (mặc định 8080)

Bản này đã được vá để: yêu cầu đăng nhập HA (chữ ký đường dẫn), chỉ cho phép IP của mục `phicomm_r1` đã cấu hình, và chỉ cho lệnh shell với quản trị viên.

> **Cần xác nhận khi cài:** file này được viết để chạy trong một tích hợp HA (`phicomm_r1`, của bên thứ ba) và không kèm `manifest.json`/`__init__.py`. Đọc phần đầu file để biết cách đăng ký view với aiohttp của HA, rồi đưa vào đúng vị trí tích hợp của bạn. Repo chưa có hướng dẫn cài đặt đã kiểm chứng cho phần này.

## 7.3. Automation phát YouTube qua webhook

Luồng: loa (`yt.sh`) → gọi webhook HA `/api/webhook/<id>` → automation "R1 Play Music" → máy phát TriTue → luồng tới loa qua DLNA.

1. Trong HA, tạo automation với **trigger: Webhook**, webhook id tự đặt (ví dụ `r1-playmusic-0123456789abcdef`), `local_only: true`.
2. Action: gọi dịch vụ của tích hợp TriTue để phát hàng đợi lên thực thể DLNA của loa (xem tên dịch vụ trong tích hợp TriTue, bên thứ ba: [TriTue2011/youtube](https://github.com/TriTue2011/youtube)).
3. Đặt id đó vào `.env` (`HA_WEBHOOK=r1-playmusic-0123456789abcdef`, chỉ id, không phải URL) và `HA_WEBHOOK_SPEAKER=r1_xxxxxxxxxxxx`, rồi khi cài loa ([docs/04](04-cai-loa.md)) id được nạp vào loa.
4. Trên loa, id được lưu tại `data/ha.webhook`, ngoài web root.

Mẫu automation (YAML, đặt trong `automations.yaml` hoặc qua giao diện):

```yaml
alias: R1 Play Music
triggers:
  - trigger: webhook
    webhook_id: r1-playmusic-0123456789abcdef
    local_only: true
    allowed_methods: [POST]
actions:
  - action: tritue_youtube_player.play_queue      # tên dịch vụ tuỳ phiên bản tích hợp TriTue
    data:
      entity_id: media_player.loa_r1_vi_du
```

> Tên dịch vụ và dữ liệu phụ thuộc phiên bản tích hợp TriTue. **Cần xác nhận** với tài liệu của dự án đó.

**Kiểm tra bước này đã đúng** (từ mạng nhà, sau khi lưu automation):

```sh
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://192.168.1.50:8123/api/webhook/r1-playmusic-0123456789abcdef
```

Mong đợi: `200`. Nếu `404`, id webhook sai hoặc automation chưa bật. Nếu `405`, kiểm tra `allowed_methods: [POST]`.

## 7.4. Hỏi AI qua HA (tuỳ chọn)

`homeassistant/hoi_ai.py` và `script_hoi_ai.yaml`: dịch vụ `script.hoi_ai_thong_minh` gọi hub (`127.0.0.1:8102/api/brain`) để hỏi AI và đọc câu trả lời. Khoá và model AI đặt trong trang admin của hub (`/admin/ai`), không nằm trong file này. Xem [docs/14, mục 6](14-khoa-api.md).

Thêm `script_hoi_ai.yaml` vào `scripts.yaml` (hoặc include) và đặt `hoi_ai.py` làm dịch vụ theo cách bạn chạy HA (ví dụ `python_script`).

**Kiểm tra bước này đã đúng:** chạy script `script.hoi_ai_thong_minh` trong HA với câu hỏi thử "xin chào". Mong đợi: có câu trả lời ngắn được đọc hoặc hiện trong nhật ký. Lưu ý: `/api/brain` của hub **chỉ nhận yêu cầu từ `127.0.0.1`** (xem `hub/hub.py`), nên HA phải chạy **trên cùng máy chủ** với hub (ví dụ HA chạy Docker với mạng `host` trên máy chủ QZPLAY). Nếu HA chạy máy khác, tính năng này không dùng được như hiện trạng.

## 7.5. Theo IP loa qua MQTT (tuỳ chọn)

`homeassistant/r1link_follow.py`: thay vì gán cứng IP cho mục `phicomm_r1`, theo IP mới của loa khi loa báo về qua MQTT (`r1/<id>/state`). Mỗi mục gắn với một mã loa (`r1link_id`, ví dụ `r1_xxxxxxxxxxxx`). Cần thư viện MQTT của HA đã bật.

**Kiểm tra bước này đã đúng:** trong nhật ký HA không có lỗi `mqtt` và thực thể loa cập nhật IP khi loa đổi địa chỉ.
