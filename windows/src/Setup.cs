// Cài / gỡ QZPLAY trong thư mục của người dùng (không cần quyền quản trị).
using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

namespace QZPLAY
{
    static class Setup
    {
        const string UninstallKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\QZPLAY";
        static string StartMenuLink => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "QZPLAY.lnk");
        static string DesktopLink => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "QZPLAY.lnk");

        public static void Install(string from, bool quiet)
        {
            try
            {
                Directory.CreateDirectory(Program.Dir);
                CopyWhenFree(from, Program.Exe);   // bản cũ đang mở (lúc tự cập nhật) thì chờ nó đóng
                ExtractLoader();
                File.WriteAllBytes(Path.Combine(Program.Dir, "qzplay.ico"), Program.Resource("qzplay.ico"));
                Link(StartMenuLink);
                if (!quiet || File.Exists(DesktopLink)) Link(DesktopLink);
                Register();
            }
            catch (Exception e)
            {
                MessageBox.Show("Chưa cài được QZPLAY:\n" + e.Message + "\n\nNếu QZPLAY đang mở, hãy đóng rồi chạy lại file cài.",
                    "QZPLAY", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }
            if (!quiet)
                MessageBox.Show($"Đã cài QZPLAY {Program.Version}.\nTừ giờ mở QZPLAY bằng icon trên màn hình hoặc trong menu Start.",
                    "QZPLAY", MessageBoxButtons.OK, MessageBoxIcon.Information);
            Process.Start(new ProcessStartInfo(Program.Exe) { UseShellExecute = true, WorkingDirectory = Program.Dir });
        }

        static void CopyWhenFree(string from, string to)
        {
            for (int i = 0; ; i++)
            {
                try { File.Copy(from, to, true); return; }
                catch (IOException) when (i < 30) { Thread.Sleep(500); }
            }
        }

        public static void ExtractLoader()
        {
            string arch = RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64"
                : Environment.Is64BitProcess ? "x64" : "x86";
            byte[] dll = Program.Resource(arch + ".WebView2Loader.dll");
            string path = Path.Combine(Program.Dir, "WebView2Loader.dll");
            try
            {
                if (!File.Exists(path) || new FileInfo(path).Length != dll.Length) File.WriteAllBytes(path, dll);
            }
            catch (IOException) { /* đang được dùng: giữ bản có sẵn */ }
        }

        static void Link(string path)
        {
            // WScript.Shell có sẵn trong mọi Windows
            Type t = Type.GetTypeFromProgID("WScript.Shell");
            object shell = Activator.CreateInstance(t);
            object link = t.InvokeMember("CreateShortcut", System.Reflection.BindingFlags.InvokeMethod, null, shell, new object[] { path });
            Type lt = link.GetType();
            void Set(string name, object value) => lt.InvokeMember(name, System.Reflection.BindingFlags.SetProperty, null, link, new[] { value });
            Set("TargetPath", Program.Exe);
            Set("WorkingDirectory", Program.Dir);
            Set("IconLocation", Program.Exe + ",0");
            Set("Description", "QZPLAY - nghe nhạc và điều khiển loa");
            lt.InvokeMember("Save", System.Reflection.BindingFlags.InvokeMethod, null, link, null);
            Marshal.FinalReleaseComObject(link);
            Marshal.FinalReleaseComObject(shell);
        }

        static void Register()
        {
            using (var k = Registry.CurrentUser.CreateSubKey(UninstallKey))
            {
                k.SetValue("DisplayName", "QZPLAY");
                k.SetValue("DisplayVersion", Program.Version);
                k.SetValue("Publisher", "QZAI");
                k.SetValue("DisplayIcon", Program.Exe + ",0");
                k.SetValue("InstallLocation", Program.Dir);
                k.SetValue("UninstallString", "\"" + Program.Exe + "\" --uninstall");
                k.SetValue("NoModify", 1, RegistryValueKind.DWord);
                k.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                k.SetValue("EstimatedSize", (int)(new FileInfo(Program.Exe).Length / 1024) + 1024, RegistryValueKind.DWord);
            }
        }

        public static void Uninstall()
        {
            if (MessageBox.Show("Gỡ QZPLAY khỏi máy này?\n(Thông tin đăng nhập và danh sách loa lưu trên máy cũng được xoá.)",
                    "QZPLAY", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
            foreach (var p in Process.GetProcessesByName("QZPLAY"))
                if (p.Id != Process.GetCurrentProcess().Id) { try { p.CloseMainWindow(); p.WaitForExit(5000); } catch { } }
            try { File.Delete(StartMenuLink); } catch { }
            try { File.Delete(DesktopLink); } catch { }
            try { Registry.CurrentUser.DeleteSubKeyTree(UninstallKey, false); } catch { }
            // exe đang chạy không tự xoá được: nhờ cmd xoá thư mục sau khi QZPLAY thoát
            Process.Start(new ProcessStartInfo("cmd.exe",
                $"/c timeout /t 3 /nobreak >nul & rmdir /s /q \"{Program.Dir}\"")
            { CreateNoWindow = true, UseShellExecute = false, WorkingDirectory = Path.GetTempPath() });
            MessageBox.Show("Đã gỡ QZPLAY.", "QZPLAY", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
    }
}
