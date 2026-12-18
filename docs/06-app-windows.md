# 6. Build app Windows (QZPLAY PC)

App `windows/src/` là cửa sổ **WinForms + WebView2** mở trang điều khiển của hub hoặc trang của loa. Một file exe tự cài vào thư mục người dùng (không cần quyền quản trị, xem `Setup.cs`).

## Giá trị mẫu, bạn thay bằng gì

| Giá trị mẫu | Bạn thay bằng | Thay ở file nào | Lấy ở đâu |
|---|---|---|---|
| `r1.example.com` | tên miền HTTPS của hub | `windows/src/Program.cs` (`Home`, `UpdateInfo`, thay `YOUR_DOMAIN`); `MainForm.cs` (danh sách cho phép) | [docs/13](13-truy-cap-tu-xa.md) |
| `r1loa.example.com` | tên miền trang 8090 của loa (tuỳ chọn) | `windows/src/MainForm.cs` (`PageHost`, thay `YOUR_LOA_DOMAIN`) | tên miền của bạn |
| `192.168.1.50` | IP LAN máy chủ hub | `windows/src/Scanner.cs` (`HubList`, thay `YOUR_SERVER_IP`) | [docs/02](02-yeu-cau.md) |

Trong repo, các chỗ trên vẫn để `YOUR_...` (placeholder). Bạn thay trước khi build.

Tên công ty/tác giả trong `windows/src/QZPLAY.csproj` (`Company`, `Copyright`), `app.manifest` (`name`) và `Setup.cs` (`Publisher`) là **QZAI** (tác giả dự án). Nếu phát hành lại dưới tên khác, đổi ba chỗ này.

## Yêu cầu

- Windows 10 hoặc 11, có **WebView2 Runtime** (thường đã có sẵn trên Windows 11).
- **.NET SDK** có hỗ trợ `net48` (kèm targeting pack .NET Framework 4.8).
- Kết nối Internet lần đầu để NuGet tải `Microsoft.Web.WebView2` 1.0.2535.41 và `Microsoft.NETFramework.ReferenceAssemblies`.

**Kiểm tra bước này đã đúng:**

```sh
dotnet --list-sdks
```

Mong đợi: có ít nhất một dòng, ví dụ `8.0.xxx [C:\Program Files\dotnet\sdk]`. Nếu không có, cài .NET SDK trước.

## Build

```sh
cd windows/src
dotnet restore
dotnet build -c Release
```

Kết quả: `bin/Release/net48/QZPLAY.exe` (thư mục `bin/` đã bị `.gitignore`).

**Kiểm tra bước này đã đúng:**

```sh
ls -l bin/Release/net48/QZPLAY.exe
```

Mong đợi: file tồn tại. Chạy thử bằng `bin\Release\net48\QZPLAY.exe`: cửa sổ mở trang điều khiển của hub (cần hub đang chạy và địa chỉ đã thay đúng).

> `QZPLAY.csproj` có ghi chú "dựng: python ../build_win.py". Script đó **không có trong bản chia sẻ này**; nếu cần gói cài đặt đầy đủ (exe tự cài, nhúng các dll WebView2), hãy viết script đóng gói riêng hoặc dùng `dotnet publish`. Mục này là việc còn mở.

## Cập nhật tự động

Hub có `hub/www/win-version.json`, ví dụ:

```json
{"version": "1.0.2", "url": "https://r1.example.com/app/QZPLAY-Setup.exe"}
```

App kiểm tra `UpdateInfo` và mở liên kết tải. Khi phát hành bản mới: tăng `<Version>` trong `QZPLAY.csproj`, build, đưa exe lên thư mục `app/` của hub (phục vụ qua HTTPS) và sửa `win-version.json` cho khớp.

**Kiểm tra bước này đã đúng:** `curl -s https://r1.example.com/app/win-version.json` trả về JSON có `version` mới.

## Ký mã

Bản exe không ký sẽ bị Windows SmartScreen cảnh báo. Nên ký bằng chứng chỉ code-signing của riêng bạn (`signtool`). Không commit chứng chỉ vào repo. Chi tiết: [docs/14, mục 10](14-khoa-api.md).
