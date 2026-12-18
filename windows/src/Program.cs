// QZPLAY cho Windows. Một file exe làm cả hai việc:
//   - chạy từ chỗ khác (vừa tải về): tự cài vào %LOCALAPPDATA%\Programs\QZPLAY, tạo icon desktop + menu Start,
//     đăng ký mục gỡ cài trong Windows, rồi mở app. Không cần quyền quản trị.
//   - chạy từ thư mục đã cài: mở cửa sổ QZPLAY (WebView2, nhân Edge) với trang https://YOUR_DOMAIN/app/
//   - "QZPLAY.exe --uninstall": gỡ (Windows gọi lệnh này từ Cài đặt > Ứng dụng).
// Các dll WebView2 được nhúng trong exe: bản .NET được nạp từ bộ nhớ, WebView2Loader.dll bung ra thư mục cài.
using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Windows.Forms;

namespace QZPLAY
{
    static class Program
    {
        public const string Version = "1.0.2";
        public const string Home = "https://YOUR_DOMAIN/app/";
        public const string UpdateInfo = "https://YOUR_DOMAIN/app/win-version.json";

        public static string Dir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "QZPLAY");
        public static string Exe => Path.Combine(Dir, "QZPLAY.exe");

        [STAThread]
        static void Main(string[] args)
        {
            AppDomain.CurrentDomain.AssemblyResolve += FromResources;
            System.Net.ServicePointManager.SecurityProtocol |= System.Net.SecurityProtocolType.Tls12;
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            if (args.Contains("--uninstall")) { Setup.Uninstall(); return; }
            // chạy thử tại chỗ (không cài, dữ liệu để cạnh file exe)
            if (args.Contains("--portable"))
            {
                Dir = Path.GetDirectoryName(Path.GetFullPath(Application.ExecutablePath));
                Setup.ExtractLoader();
                Run();
                return;
            }

            string self = Path.GetFullPath(Application.ExecutablePath);
            if (!string.Equals(self, Path.GetFullPath(Exe), StringComparison.OrdinalIgnoreCase))
            {
                Setup.Install(self, quiet: args.Contains("--update"));
                return;
            }
            Setup.ExtractLoader();
            Run();
        }

        // tách riêng để các kiểu WebView2 chỉ được nạp sau khi đã gắn FromResources
        static void Run() => Application.Run(new MainForm());

        public static byte[] Resource(string name)
        {
            using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
            {
                if (s == null) return null;
                var m = new MemoryStream();
                s.CopyTo(m);
                return m.ToArray();
            }
        }

        static Assembly FromResources(object sender, ResolveEventArgs e)
        {
            string name = new AssemblyName(e.Name).Name + ".dll";
            var bytes = Resource(name);
            return bytes == null ? null : Assembly.Load(bytes);
        }
    }
}
