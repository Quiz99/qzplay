# 2. Yêu cầu trước khi cài

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Lấy ở đâu |
|---|---|---|
| `192.168.1.50` | IP LAN cố định của máy chủ hub | `ip -4 addr show` trên máy chủ |
| `192.168.1.60` | IP LAN cố định của loa | trang router hoặc danh sách thiết bị Wi-Fi |
| `r1.example.com` | tên miền HTTPS (chỉ khi dùng từ xa) | tên miền của bạn, xem [docs/13](13-truy-cap-tu-xa.md) |
| `myuser` | tài khoản Linux trên máy chủ | `whoami` |

## Phần cứng và phần mềm

**Máy chủ (hub):**
- Linux (Debian, Ubuntu hoặc tương đương) có **Docker Engine** và **Docker Compose v2**.
- Chạy liên tục, IP LAN cố định (đặt IP tĩnh hoặc DHCP reservation trên router).
- RAM khoảng 1 GB trở lên; vài GB dung lượng cho image và dữ liệu.
- Nếu dùng từ xa: một **tên miền** và tunnel ([docs/13](13-truy-cap-tu-xa.md)), hoặc Tailscale, hoặc reverse proxy có HTTPS.

**Loa Phicomm R1:**
- Đã cài AI BOX (firmware của nhà cung cấp). QZPLAY không cung cấp và không kèm file cài AI BOX.
- Cùng mạng LAN với máy chủ và điện thoại. Nên dùng **Wi-Fi 5 GHz** (đặc biệt cho karaoke: độ trễ và mất gói tốt hơn).
- Máy tính để cài qua ADB (Windows, Linux hoặc macOS) nếu cài lần đầu.

**Điện thoại:** Android 5.0 (API 21) trở lên cho app điện thoại; Android đời mới hơn cho karaoke.

**Máy dựng bản (PC dev):**
- Python 3.10 trở lên (chạy các script `build_*.py`).
- **Android SDK**: build-tools **34.0.0**, platform **android-34** (`android.jar`), đặt tại `%LOCALAPPDATA%\Android\Sdk` hoặc biến `ANDROID_HOME`.
- **JDK 17** (có `javac` và `keytool`).
- Windows: .NET SDK để build project `net48` ([docs/06](06-app-windows.md)).
- Để build karaoke `libfast.so`: **Android NDK r27c** ([docs/08](08-karaoke.md)).

**Thành phần bên thứ ba cần cài riêng** (không nằm trong repo): xem [docs/12](12-ben-thu-ba.md). Khoá và mật khẩu cần chuẩn bị: [docs/14](14-khoa-api.md).

## Kiến thức tối thiểu

- Biết mở terminal, sửa file văn bản, chạy lệnh Docker.
- Biết cấu hình DNS cho tên miền (nếu dùng từ xa).

## Kiểm tra nhanh trước khi bắt đầu

```sh
docker --version && docker compose version
python3 --version
java -version          # cần JDK 17
ping -c 1 192.168.1.60 # thay bằng IP loa của bạn
```

**Kiểm tra bước này đã đúng:**
- Hai lệnh Docker in phiên bản (ví dụ `Docker Compose version v2.x`).
- `python3 --version` in `Python 3.10` trở lên.
- `java -version` in `openjdk version "17...`.
- `ping` nhận được phản hồi (`bytes from 192.168.1.60` hoặc `1 received`). Nếu không ping được, loa và máy chủ chưa cùng mạng.

Danh sách đầy đủ các chỗ cần thay: [docs/11](11-tham-so-hoa.md).
