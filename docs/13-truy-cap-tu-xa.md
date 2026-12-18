# 13. Truy cập từ xa (điện thoại ngoài nhà, Cloudflare Tunnel)

Tài liệu này hướng dẫn đưa **hub** và **kênh MQTT cho loa** ra Internet một cách an toàn, để app điện thoại điều khiển loa khi bạn không ở nhà. Hệ thống gốc dùng **Cloudflare Tunnel**; có hai phương án thay thế ở cuối trang.

Bạn **không cần mở cổng** trên router: `cloudflared` tự tạo đường kết nối ra ngoài tới Cloudflare, rồi Cloudflare chuyển yêu cầu về máy chủ của bạn.

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `example.com` | tên miền **của bạn** (đã mua và đưa vào Cloudflare) | Cloudflare Dashboard → Add a site |
| `r1.example.com` | tên miền hub (ví dụ `r1.<tên-miền-của-bạn>`) | bạn tự đặt, không cần tạo trước |
| `r1mqtt.example.com` | tên miền WebSocket MQTT cho loa (ví dụ `r1mqtt.<tên-miền-của-bạn>`) | bạn tự đặt |
| `6b1f2c3d-0000-4000-8000-0123456789ab` | UUID của tunnel | in ra khi chạy `cloudflared tunnel create` |
| `/home/myuser/.cloudflared/` | thư mục chứa file xác thực tunnel | `echo $HOME/.cloudflared` trên máy chủ |
| `myuser` | tài khoản Linux trên máy chủ | `whoami` trên máy chủ |
| `192.168.1.50` | IP LAN của máy chủ hub | `ip -4 addr show` trên máy chủ |

Trong các lệnh bên dưới: thay `r1.example.com`, `r1mqtt.example.com`, `myuser` và UUID bằng giá trị của bạn.

## Điều cần biết trước

| Thành phần | Đi ra Internet? | Ghi chú |
|---|---|---|
| Hub, cổng 8102 | **Có**, qua `https://r1.example.com` | Hub nhận biết yêu cầu qua tunnel bằng header `CF-Connecting-IP`, nên trang `/admin` và `/api/brain` **không mở** qua tunnel (trả 404). Quản trị chỉ làm trong mạng nhà. |
| MQTT WebSocket, cổng 9002 | **Có**, qua `https://r1mqtt.example.com` (`wss://`) | Dùng cho loa (tài khoản `r1_*`, quyền chỉ topic của chính nó theo ACL). Listener này dùng chung file `passwd` với hub và HA, nên **không** đưa tài khoản `r1hub` hay HA ra kênh từ xa. Cổng 9002 trong `docker-compose.yml` chỉ lắng nghe `127.0.0.1`. |
| MQTT cổng 1883 | **Không** | Loa, HA và hub nói chuyện qua cổng này trong LAN. |
| AI BOX shell, cổng 8080 | **Không bao giờ** | Không có mật khẩu. |
| Cổng 8082, 8090, 8095 của loa | **Không** | Chỉ trong LAN. |
| Trang `:8100` (danh bạ loa) | **Không** | Chỉ trong LAN. |

## Bước 1: Cài cloudflared trên máy chủ Linux

Tải gói `.deb` (Debian/Ubuntu, kiến trúc amd64) từ trang phát hành chính thức: `https://github.com/cloudflare/cloudflared/releases` (tìm `cloudflared-linux-amd64.deb`). Rồi:

```sh
cd ~/Downloads
sudo dpkg -i cloudflared-linux-amd64.deb
```

**Kiểm tra bước này đã đúng:**

```sh
cloudflared --version
```

Mong đợi: một dòng dạng `cloudflared version 2026.x.x ...`. Nếu báo `command not found`, kiểm tra lại bước `dpkg`.

## Bước 2: Đăng nhập Cloudflare và chọn tên miền

```sh
cloudflared tunnel login
```

Lệnh mở một đường dẫn trình duyệt. Đăng nhập tài khoản Cloudflare, chọn đúng tên miền `example.com` (tên miền của bạn). Khi xong, file `~/.cloudflared/cert.pem` được tạo.

**Kiểm tra bước này đã đúng:**

```sh
ls -l ~/.cloudflared/cert.pem
```

Mong đợi: file tồn tại. Nếu chưa có, chạy lại `tunnel login` và chọn đúng tên miền.

## Bước 3: Tạo tunnel

```sh
cloudflared tunnel create qzplay
```

Mong đợi: thông báo có dạng `Created tunnel qzplay with id 6b1f2c3d-0000-4000-8000-0123456789ab` và một file `~/.cloudflared/<UUID>.json`.

**Lưu ý bảo mật:** file `<UUID>.json` và `cert.pem` là **bí mật**: ai có chúng có thể chạy tunnel của bạn. Giữ quyền chỉ đọc cho chủ sở hữu và không đưa vào git:

```sh
chmod 600 ~/.cloudflared/*.json ~/.cloudflared/cert.pem
```

## Bước 4: Viết file cấu hình `config.yml`

Tạo file `~/.cloudflared/config.yml` (thay UUID, đường dẫn và tên miền):

```yaml
tunnel: 6b1f2c3d-0000-4000-8000-0123456789ab
credentials-file: /home/myuser/.cloudflared/6b1f2c3d-0000-4000-8000-0123456789ab.json

ingress:
  # Hub (điện thoại, PC, Home Assistant ngoài nhà, trang điều khiển)
  - hostname: r1.example.com
    service: http://127.0.0.1:8102
  # WebSocket MQTT cho loa (R1 Link ngoài nhà)
  - hostname: r1mqtt.example.com
    service: http://127.0.0.1:9002
  # Mọi tên miền khác: từ chối
  - service: http_status:404
```

Luôn giữ dòng `http_status:404` ở cuối. Không thêm dòng trỏ tới cổng 8080, 8082, 8090, 1883 hay 8100.

**Kiểm tra bước này đã đúng:**

```sh
cloudflared tunnel ingress validate
```

Mong đợi: thông báo `OK` hoặc `Validated`, không có lỗi cú pháp.

## Bước 5: Trỏ tên miền về tunnel

```sh
cloudflared tunnel route dns qzplay r1.example.com
cloudflared tunnel route dns qzplay r1mqtt.example.com
```

Mong đợi mỗi lệnh in: `Added CNAME r1.example.com which will route to this tunnel` (tương tự cho `r1mqtt`).

Kiểm tra trên Cloudflare Dashboard: mục DNS của `example.com` có hai bản ghi CNAME (proxied, màu cam) trỏ tới `<UUID>.cfargotunnel.com`.

## Bước 6: Chạy tunnel như dịch vụ (systemd)

Đưa cấu hình vào thư mục hệ thống rồi cài dịch vụ:

```sh
sudo mkdir -p /etc/cloudflared
sudo cp ~/.cloudflared/config.yml /etc/cloudflared/config.yml
sudo cp ~/.cloudflared/6b1f2c3d-0000-4000-8000-0123456789ab.json /etc/cloudflared/
sudo cloudflared --config /etc/cloudflared/config.yml service install
sudo systemctl enable --now cloudflared
```

Nếu `service install` báo không nhận cờ `--config`, chỉ cần đặt file ở `/etc/cloudflared/config.yml` rồi chạy `sudo cloudflared service install` (không kèm cờ), sau đó `sudo systemctl enable --now cloudflared`.

Trong `/etc/cloudflared/config.yml`, đường dẫn `credentials-file` phải trỏ tới file đã copy (`/etc/cloudflared/<UUID>.json`). Sửa dòng đó nếu cần.

**Kiểm tra bước này đã đúng:**

```sh
sudo systemctl status cloudflared --no-pager | head -5
sudo journalctl -u cloudflared -n 20 --no-pager
```

Mong đợi: `active (running)`; trong log có dòng `Registered tunnel connection` (ít nhất một dòng, thường là 4 kết nối).

## Bước 7: Cập nhật `.env` của hub

Trong file `.env` ở thư mục QZPLAY trên máy chủ:

```sh
PUBLIC_ORIGIN=https://r1.example.com
```

Biến này được hub dùng để tạo đường dẫn công khai (xem `hub/hub.py`, biến `ORIGIN`). Sau khi sửa:

```sh
cd /opt/qzplay
docker compose up -d hub
```

## Bước 8: Kiểm tra từ bên ngoài

Chạy các lệnh dưới đây từ **một mạng khác** (ví dụ 4G trên điện thoại, hoặc máy đang tắt Wi-Fi nhà), không chạy từ máy chủ:

```sh
# 1. Hub trả trang chủ qua HTTPS
curl -s -o /dev/null -w '%{http_code}\n' https://r1.example.com/
```
Mong đợi: `200` (hoặc `3xx`).

```sh
# 2. Trang quản trị KHÔNG mở qua tunnel (đây là kết quả đúng)
curl -s -o /dev/null -w '%{http_code}\n' https://r1.example.com/admin
```
Mong đợi: `404`. Nếu ra `401` nghĩa là tunnel đang đi thẳng tới hub mà không có header Cloudflare; kiểm tra lại đường vào.

```sh
# 3. Kênh MQTT WebSocket nâng cấp được kết nối
curl -i -N --http1.1 --max-time 5 \
  -H "Connection: Upgrade" -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
  -H "Sec-WebSocket-Protocol: mqtt" https://r1mqtt.example.com/ | head -1
```
Mong đợi: `HTTP/1.1 101 Switching Protocols` (cờ `--http1.1` bắt buộc, vì nâng cấp WebSocket không chạy trên HTTP/2). Nếu ra `502`, xem mục "Xử lý sự cố" bên dưới.

## Bước 9: Đổi địa chỉ trong app và loa (bắt buộc, phải build lại)

Mã nguồn đang để placeholder. Khi bạn dùng tên miền thật, phải thay ở các chỗ sau rồi build lại app và gói cài loa. Danh sách đầy đủ: [docs/11-tham-so-hoa.md](11-tham-so-hoa.md).

| Thay `YOUR_...` | Bằng | Ở đâu |
|---|---|---|
| `YOUR_DOMAIN` | `r1.example.com` | `hub/hub.py`, `hub/www/*`, `card/r1-youtube-card.js`, `android/src/.../MainActivity.java`, `r1link-app/src/.../Ota.java`, `r1link-app/src/.../Player.java`, `windows/src/Program.cs`, `speaker-page/app.js` |
| `YOUR_MQTT_DOMAIN` | `r1mqtt.example.com` | `r1link-app/src/com/example/qzplay/r1link/LinkService.java` (hằng `DEFAULT_REMOTE`, dạng `wss://r1mqtt.example.com/`) |

Sau đó dựng lại `R1Link.apk` và gói cài (`setup/build_setup.py`), rồi cập nhật app Android và Windows. Loa đã cài sẽ nhận cấu hình mới khi cập nhật OTA.

## Phương án thay thế

### A. Tailscale (không cần tên miền)

- Cài Tailscale trên máy chủ và trên điện thoại/PC của bạn, dùng cùng một tài khoản. Các máy thấy nhau qua địa chỉ `100.x.y.z` (mạng riêng, mã hoá WireGuard).
- Từ xa, app truy cập hub bằng địa chỉ Tailscale của máy chủ thay vì tên miền.
- **Hạn chế cần biết:** mã app hiện đặt sẵn địa chỉ HTTPS (`YOUR_DOMAIN`). Phải chỉnh mã và kiểm chứng lại trước khi dùng. Repo **chưa có hướng dẫn đã kiểm chứng** cho phương án này. Cần xác nhận khi cài.
- Không mở Tailscale cho người lạ: mỗi thiết bị bạn thêm vào tailnet đều thấy hub.

### B. Chỉ dùng trong LAN (không ra Internet)

- Không cần tunnel, không cần tên miền. Điện thoại và loa cùng Wi-Fi nhà.
- Dùng địa chỉ `http://192.168.1.50:8102` (`LAN_BASE`) như mặc định trong `.env.example`.
- Không điều khiển được khi ở ngoài nhà. Đây là lựa chọn an toàn nhất.

### So sánh nhanh

| Tiêu chí | Cloudflare Tunnel (gốc) | Tailscale | Chỉ LAN |
|---|---|---|---|
| Cần tên miền | Có | Không | Không |
| Cần tài khoản | Cloudflare | Tailscale | Không |
| Mở cổng router | Không | Không | Không |
| Điều khiển ngoài nhà | Có (đã có trong mã) | Có, cần chỉnh mã | Không |
| Đã kiểm chứng trong repo | Có (hướng dẫn trên) | Chưa | Có (mặc định) |
| Độ khó | Trung bình | Dễ, nhưng cần chỉnh mã | Dễ nhất |

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách kiểm tra |
|---|---|---|
| `https://r1.example.com/` báo `502` | Hub chưa chạy hoặc không ở cổng 8102 | `docker compose ps`; `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8102/` trên máy chủ |
| `r1mqtt.example.com` báo `502` hoặc không `101` | Mosquitto chưa mở cổng 9002 trên `127.0.0.1` | `docker compose ps mosquitto`; kiểm tra `ports` trong `docker-compose.yml` |
| Cloudflare báo `1033` hoặc `Argo Tunnel error` | Tunnel đang tắt | `sudo systemctl status cloudflared` |
| Đăng nhập điều khiển từ xa lỗi cookie/HTTPS | `PUBLIC_ORIGIN` không khớp tên miền | Sửa `.env`, `docker compose up -d hub` |

Xem thêm: [docs/10-xu-ly-su-co.md](10-xu-ly-su-co.md).

## Tham khảo

- Tài liệu Cloudflare Tunnel: `https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/` (chọn mục cloudflared).
- Tailscale: `https://tailscale.com/kb` (cần xác nhận các bước khi áp dụng).
