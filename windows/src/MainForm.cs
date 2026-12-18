// Cửa sổ QZPLAY (WebView2, hồ sơ riêng nên giữ đăng nhập), giống app Android:
//   - mạng nhà: trang QZPLAY của loa (cổng 8090) mở dưới tên http://YOUR_LOA_DOMAIN/ — app chuyển yêu cầu sang loa
//     (YouTube không cho nhúng khi trang mở bằng địa chỉ IP);
//   - không thấy loa: quét cả dải mạng (Scanner), chọn loa, nhập IP, hoặc sang điều khiển từ xa;
//   - từ xa: https://YOUR_DOMAIN/app/
// Trang gọi app qua window.R1App (cùng tên hàm như app Android).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace QZPLAY
{
    sealed class MainForm : Form
    {
        const string PageHost = "YOUR_LOA_DOMAIN";   // trang của loa (app chuyển sang http://<loa>:8090)
        const string LocalHost = "qzplay.local";               // trang quét/chọn loa của app
        readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(15, 15, 15) };
        CoreWebView2Environment env;
        string bridgeId;
        List<Speaker> known = new List<Speaker>();
        CancellationTokenSource scanning;
        FormWindowState stateBeforeFull;
        FormBorderStyle borderBeforeFull;

        static string BoundsFile => Path.Combine(Program.Dir, "window.txt");
        static string SettingsFile => Path.Combine(Program.Dir, "settings.txt");
        static readonly Regex IPV4 = new Regex(@"^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$");

        public MainForm()
        {
            Text = "QZPLAY";
            BackColor = Color.FromArgb(15, 15, 15);
            MinimumSize = new Size(380, 520);
            Size = new Size(1280, 820);
            StartPosition = FormStartPosition.CenterScreen;
            using (var s = new MemoryStream(Program.Resource("qzplay.ico"))) Icon = new Icon(s);
            RestoreBounds_();
            Controls.Add(web);
            ServicePointManager.DefaultConnectionLimit = 16;
            Load += async (s, e) => await Start();
            FormClosing += (s, e) => { scanning?.Cancel(); SaveBounds(); };
        }

        // ---------------------------------------------------------------- cài đặt nhỏ (key=value)
        static Dictionary<string, string> settings;
        static string Get(string k) { Load_(); return settings.TryGetValue(k, out var v) ? v : ""; }
        static void Set(string k, string v)
        {
            Load_(); settings[k] = v ?? "";
            try { File.WriteAllLines(SettingsFile, settings.Select(p => p.Key + "=" + p.Value)); } catch { }
        }
        static void Load_()
        {
            if (settings != null) return;
            settings = new Dictionary<string, string>();
            try { foreach (var l in File.ReadAllLines(SettingsFile)) { int i = l.IndexOf('='); if (i > 0) settings[l.Substring(0, i)] = l.Substring(i + 1); } } catch { }
        }
        static string DeviceId()
        {
            string id = Get("device_id");
            if (id.Length == 0) { id = Guid.NewGuid().ToString(); Set("device_id", id); }
            return id;
        }

        // ---------------------------------------------------------------- khởi động
        async Task Start()
        {
            try
            {
                CoreWebView2Environment.SetLoaderDllFolderPath(Program.Dir);
                var options = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
                env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Dir, "Data"), options);
                await web.EnsureCoreWebView2Async(env);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                if (MessageBox.Show("Máy chưa có Microsoft Edge WebView2 (QZPLAY cần nó để hiển thị).\nMở trang tải của Microsoft?",
                        "QZPLAY", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) == DialogResult.Yes)
                    Open("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
                Close();
                return;
            }
            var core = web.CoreWebView2;
            core.Settings.UserAgent += " QZPLAYWindows/" + Program.Version;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.DocumentTitleChanged += (s, e) => Text = string.IsNullOrWhiteSpace(core.DocumentTitle) ? "QZPLAY" : core.DocumentTitle;
            core.NewWindowRequested += (s, e) => { e.Handled = true; Open(e.Uri); };
            core.ContainsFullScreenElementChanged += (s, e) => FullScreen(core.ContainsFullScreenElement);
            core.AddWebResourceRequestedFilter("http://" + PageHost + "/*", CoreWebView2WebResourceContext.All);
            core.AddWebResourceRequestedFilter("http://" + LocalHost + "/*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += OnRequest;
            core.WebMessageReceived += OnMessage;
            await Bridge();
            await Home(false);
            _ = CheckUpdate(false);
        }

        /// <summary>Mạng nhà: loa đã chọn còn trả lời thì mở trang của nó, không thì quét.</summary>
        async Task Home(bool forceScan)
        {
            string ip = Get("speaker");
            if (!forceScan && IPV4.IsMatch(ip) && await Scanner.Open(ip, 8090, 1200))
            {
                Remember(new Speaker { Ip = ip, Id = Get("speaker_id"), Name = Get("speaker_name"), Page = true });
                await Bridge();
                OpenSpeaker(ip);
                _ = QuietScan();
                return;
            }
            await ScanPage();
        }

        /// <summary>Thêm/cập nhật một loa trong danh sách gửi cho trang (giữ tên, mã đã biết).</summary>
        void Remember(Speaker s)
        {
            if (string.IsNullOrEmpty(s.Id)) s.Id = "ip_" + s.Ip;
            if (string.IsNullOrEmpty(s.Name)) s.Name = "Loa " + s.Ip;
            known = known.Where(k => k.Ip != s.Ip && k.Id != s.Id).Concat(new[] { s }).ToList();
        }

        /// <summary>Quét mạng phía sau (không hiện màn quét): trang "Chọn loa" luôn có đủ loa Local.</summary>
        async Task QuietScan()
        {
            try
            {
                var hub = await Task.Run(() => Scanner.FromHub());
                var found = await Scanner.Scan(null, CancellationToken.None);
                foreach (var s in found)
                {
                    var h = hub.FirstOrDefault(x => x.Ip == s.Ip);
                    if (h != null && h.Name.Length > 0) { s.Name = h.Name; s.Id = h.Id; }
                }
                string saved = Get("speaker");
                var keep = known.Where(k => k.Ip == saved && !found.Any(f => f.Ip == saved)).ToList();
                known = found.Concat(keep).ToList();
                await Bridge();
                await web.CoreWebView2.ExecuteScriptAsync("window.__qzplayList = " + ListJson() + ";");
            }
            catch { }
        }

        void OpenSpeaker(string ip)
        {
            Set("speaker", ip);
            var k = known.FirstOrDefault(x => x.Ip == ip);
            if (k != null) { Set("speaker_name", k.Name); if (k.Id != null && !k.Id.StartsWith("ip_")) Set("speaker_id", k.Id); }
            web.CoreWebView2.Navigate("http://" + PageHost + "/?app=1&loa=" + ip);
        }

        void OpenRemote()
        {
            string id = Get("speaker_id");
            web.CoreWebView2.Navigate(Program.Home + "?app=1" + (id.Length > 0 ? "&dev=" + Uri.EscapeDataString(id) : ""));
        }

        // ---------------------------------------------------------------- cầu nối cho trang: window.R1App
        async Task Bridge()
        {
            if (bridgeId != null) web.CoreWebView2.RemoveScriptToExecuteOnDocumentCreated(bridgeId);
            string list = ListJson();
            string js = @"(() => {
  const h = location.hostname;
  if (window.R1App || !(h === '" + PageHost + @"' || h === 'YOUR_DOMAIN' || h === '" + LocalHost + @"')) return;
  const post = (m) => window.chrome.webview.postMessage(m);
  const LIST = " + list + @";
  window.R1App = {
    speakers: () => JSON.stringify({ speakers: window.__qzplayList || LIST }),
    useSpeaker: (ip, id) => post({ cmd: 'use', ip: String(ip), id: String(id || '') }),
    askSpeaker: () => post({ cmd: 'ask' }),
    scan: () => post({ cmd: 'scan' }),
    lan: () => post({ cmd: 'lan' }),
    remote: () => post({ cmd: 'remote' }),
    paired: () => true,
    pair: () => post({ cmd: 'remote' }),
    checkUpdate: () => post({ cmd: 'update' }),
    version: () => '" + Program.Version + @"',
    deviceId: () => '" + DeviceId() + @"',
    deviceName: () => 'Máy tính Windows',
    speakerMode() {}, nowPlaying() {}, videoShape() {},
    share: (url) => { if (/^https:\/\/youtu\.be\/[A-Za-z0-9_-]{11}$/.test(url)) post({ cmd: 'copy', text: url }); },
  };
})();";
            bridgeId = await web.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(js);
        }

        string ListJson() => "[" + string.Join(",", known.Where(s => s.Page).Select(s =>
            $"{{\"ip\":\"{s.Ip}\",\"id\":\"{Js(s.Id)}\",\"name\":\"{Js(s.Name)}\",\"online\":true}}")) + "]";

        static string Js(string s) => (s ?? "").Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("'", "\\'");

        async void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            // chỉ nhận lệnh từ trang của loa, trang từ xa và trang của app
            string host;
            try { host = new Uri(e.Source).Host; } catch { return; }
            if (host != PageHost && host != "YOUR_DOMAIN" && host != LocalHost) return;
            string json = e.WebMessageAsJson;
            string F(string k) => Regex.Match(json, "\"" + k + "\"\\s*:\\s*\"([^\"]*)\"").Groups[1].Value;
            switch (F("cmd"))
            {
                case "use":
                    string ip = F("ip");
                    if (!IPV4.IsMatch(ip)) return;
                    Set("speaker_id", F("id"));
                    OpenSpeaker(ip);
                    break;
                case "ask": AskIp(); break;
                case "scan": await Home(true); break;
                case "lan": await Home(false); break;
                case "remote": OpenRemote(); break;
                case "update": await CheckUpdate(true); break;
                case "copy": try { Clipboard.SetText(F("text")); } catch { } break;
            }
        }

        void AskIp()
        {
            using (var f = new Form { Text = "Địa chỉ IP của loa", Width = 360, Height = 170, FormBorderStyle = FormBorderStyle.FixedDialog,
                StartPosition = FormStartPosition.CenterParent, MinimizeBox = false, MaximizeBox = false })
            {
                var box = new TextBox { Left = 16, Top = 16, Width = 310, Text = Get("speaker") };
                var ok = new Button { Text = "Mở", Left = 16, Top = 60, Width = 100, DialogResult = DialogResult.OK };
                var scan = new Button { Text = "Quét lại mạng", Left = 126, Top = 60, Width = 120, DialogResult = DialogResult.Retry };
                f.Controls.AddRange(new Control[] { box, ok, scan });
                f.AcceptButton = ok;
                var r = f.ShowDialog(this);
                if (r == DialogResult.Retry) { _ = Home(true); return; }
                if (r != DialogResult.OK) return;
                string ip = box.Text.Trim();
                if (!IPV4.IsMatch(ip)) { MessageBox.Show(this, "\"" + ip + "\" không phải địa chỉ IP (ví dụ YOUR_SPEAKER_IP).", "QZPLAY"); return; }
                Set("speaker_id", "");
                OpenSpeaker(ip);
            }
        }

        // ---------------------------------------------------------------- trang quét / chọn loa
        async Task ScanPage()
        {
            scanning?.Cancel();
            var stop = scanning = new CancellationTokenSource();
            web.CoreWebView2.Navigate("http://" + LocalHost + "/scan");
            var hub = await Task.Run(() => Scanner.FromHub());
            var found = await Scanner.Scan((done, total, n) => BeginInvoke((Action)(() =>
                _ = web.CoreWebView2.ExecuteScriptAsync($"window.progress && progress({done},{total},{n})"))), stop.Token);
            if (stop.IsCancellationRequested) return;
            // tên từ R1 Hub (ở nhà) nếu có
            foreach (var s in found)
            {
                var h = hub.FirstOrDefault(x => x.Ip == s.Ip);
                if (h != null && h.Name.Length > 0) { s.Name = h.Name; s.Id = h.Id; }
            }
            known = found;
            await Bridge();
            var withPage = found.Where(s => s.Page).ToList();
            string want = Get("speaker_id");
            var mine = withPage.FirstOrDefault(s => s.Id == want && want.Length > 0);
            if (mine != null || withPage.Count == 1) { OpenSpeaker((mine ?? withPage[0]).Ip); return; }
            web.CoreWebView2.Navigate("http://" + LocalHost + "/list");
        }

        string LocalPage(string path)
        {
            var sb = new StringBuilder();
            sb.Append(@"<!doctype html><html lang=vi><meta charset=utf-8><title>QZPLAY</title><style>
body{margin:0;background:#0f0f0f;color:#eee;font:15px/1.5 'Segoe UI',Roboto,Arial,sans-serif}
.box{max-width:460px;margin:48px auto;padding:0 20px} h2{font-weight:600;margin:0 0 6px}
.note{color:#aaa;margin:0 0 18px} .bar{height:6px;background:#2a2a2a;border-radius:3px;overflow:hidden;margin:14px 0}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff3fa4,#3fc8ff)}
button{display:block;width:100%;margin:8px 0;padding:13px;border-radius:999px;border:0;background:#2a2a2a;color:#fff;font-size:15px;cursor:pointer}
button.main{background:linear-gradient(90deg,#e0308e,#3a8fd8)} .sp{text-align:left;border-radius:14px;padding:12px 16px}
.sp small{display:block;color:#aaa} .off{opacity:.55}
</style><div class=box>");
            if (path == "/scan")
                sb.Append(@"<h2>Đang tìm loa…</h2><p class=note id=n>Quét các địa chỉ trong mạng của máy này.</p><div class=bar><i id=b></i></div>
<button onclick=""R1App.askSpeaker()"">Nhập IP loa</button><button onclick=""R1App.remote()"">Điều khiển từ xa</button>
<script>function progress(d,t,n){document.getElementById('b').style.width=(100*d/t)+'%';
document.getElementById('n').textContent='Đã quét '+d+'/'+t+' địa chỉ, thấy '+n+' loa.'}</script>");
            else
            {
                var withPage = known.Where(s => s.Page).ToList();
                var bare = known.Where(s => !s.Page).ToList();
                sb.Append(withPage.Count > 0 ? "<h2>Chọn loa</h2><p class=note>Thấy " + withPage.Count + " loa có QZPLAY trong mạng này.</p>"
                                             : "<h2>Không thấy loa có QZPLAY</h2><p class=note>Máy tính và loa phải cùng mạng. Loa mới cần cài QZPLAY bằng app Android trước.</p>");
                foreach (var s in withPage)
                    sb.Append($"<button class=sp onclick=\"R1App.useSpeaker('{s.Ip}','{Js(s.Id)}')\">{WebUtility.HtmlEncode(s.Name)}<small>{s.Ip}</small></button>");
                foreach (var s in bare)
                    sb.Append($"<button class='sp off' disabled>{WebUtility.HtmlEncode(s.Name)}<small>{s.Ip} · có AI BOX, chưa cài QZPLAY</small></button>");
                sb.Append("<button class=main onclick=\"R1App.scan()\">Quét lại</button><button onclick=\"R1App.askSpeaker()\">Nhập IP loa</button>"
                        + "<button onclick=\"R1App.remote()\">Điều khiển từ xa</button>");
            }
            sb.Append("</div></html>");
            return sb.ToString();
        }

        // ---------------------------------------------------------------- yêu cầu của trang
        async void OnRequest(object sender, CoreWebView2WebResourceRequestedEventArgs e)
        {
            var uri = new Uri(e.Request.Uri);
            if (uri.Host == LocalHost)
            {
                var body = new MemoryStream(Encoding.UTF8.GetBytes(LocalPage(uri.AbsolutePath)));
                e.Response = env.CreateWebResourceResponse(body, 200, "OK", "Content-Type: text/html; charset=utf-8\nCache-Control: no-store");
                return;
            }
            // trang của loa: chuyển sang http://<loa>:8090, chỉ GET
            var deferral = e.GetDeferral();
            try
            {
                if (e.Request.Method != "GET") { e.Response = env.CreateWebResourceResponse(null, 405, "Method Not Allowed", ""); return; }
                string ip = Get("speaker");
                if (!IPV4.IsMatch(ip)) { e.Response = env.CreateWebResourceResponse(null, 502, "Bad Gateway", ""); return; }
                var req = (HttpWebRequest)WebRequest.Create("http://" + ip + ":8090" + uri.PathAndQuery);
                req.Timeout = 60000; req.ReadWriteTimeout = 60000;   // yt.sh có thể lâu
                HttpWebResponse r;
                try { r = (HttpWebResponse)await req.GetResponseAsync(); }
                catch (WebException we) when (we.Response is HttpWebResponse wr) { r = wr; }
                using (r)
                {
                    var ms = new MemoryStream();
                    using (var s = r.GetResponseStream()) await s.CopyToAsync(ms);
                    ms.Position = 0;
                    string type = r.ContentType;
                    if (string.IsNullOrEmpty(type)) type = uri.AbsolutePath.EndsWith(".js") ? "application/javascript" : "text/html; charset=utf-8";
                    e.Response = env.CreateWebResourceResponse(ms, (int)r.StatusCode, r.StatusDescription,
                        "Content-Type: " + type + "\nCache-Control: no-store");
                }
            }
            catch
            {
                var msg = new MemoryStream(Encoding.UTF8.GetBytes("Không nối được loa"));
                e.Response = env.CreateWebResourceResponse(msg, 502, "Bad Gateway", "Content-Type: text/plain; charset=utf-8");
            }
            finally { deferral.Complete(); }
        }

        // ---------------------------------------------------------------- khác
        void FullScreen(bool on)
        {
            if (on)
            {
                stateBeforeFull = WindowState; borderBeforeFull = FormBorderStyle;
                FormBorderStyle = FormBorderStyle.None;
                WindowState = FormWindowState.Normal; WindowState = FormWindowState.Maximized;
            }
            else { FormBorderStyle = borderBeforeFull; WindowState = stateBeforeFull; }
        }

        static void Open(string url)
        {
            if (url != null && (url.StartsWith("https://") || url.StartsWith("http://")))
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }

        // tự cập nhật: win-version.json = {"version":"1.0.2","url":"https://.../QZPLAY-Setup.exe"}
        async Task CheckUpdate(bool asked)
        {
            try
            {
                string json;
                using (var c = new WebClient()) json = await c.DownloadStringTaskAsync(Program.UpdateInfo + "?t=" + DateTime.UtcNow.Ticks);
                string ver = Regex.Match(json, "\"version\"\\s*:\\s*\"([0-9.]+)\"").Groups[1].Value;
                string url = Regex.Match(json, "\"url\"\\s*:\\s*\"(https://[^\"]+)\"").Groups[1].Value;
                if (ver.Length == 0 || url.Length == 0 || new Version(ver) <= new Version(Program.Version))
                {
                    if (asked) MessageBox.Show(this, $"QZPLAY {Program.Version} là bản mới nhất.", "QZPLAY");
                    return;
                }
                if (MessageBox.Show(this, $"Có QZPLAY bản mới {ver} (đang dùng {Program.Version}). Cập nhật ngay?", "QZPLAY",
                        MessageBoxButtons.YesNo, MessageBoxIcon.Information) != DialogResult.Yes) return;
                string file = Path.Combine(Path.GetTempPath(), "QZPLAY-Setup-" + ver + ".exe");
                using (var c = new WebClient()) await c.DownloadFileTaskAsync(url, file);
                Process.Start(new ProcessStartInfo(file, "--update") { UseShellExecute = true });
                Close();   // bản cài mới chờ cửa sổ này đóng rồi chép đè
            }
            catch { if (asked) MessageBox.Show(this, "Chưa kiểm tra được bản mới (không có mạng?).", "QZPLAY"); }
        }

        void RestoreBounds_()
        {
            try
            {
                var p = File.ReadAllText(BoundsFile).Split(',');
                var r = new Rectangle(int.Parse(p[0]), int.Parse(p[1]), int.Parse(p[2]), int.Parse(p[3]));
                if (Screen.FromRectangle(r).WorkingArea.IntersectsWith(r))
                {
                    StartPosition = FormStartPosition.Manual;
                    Bounds = r;
                    if (p.Length > 4 && p[4] == "max") WindowState = FormWindowState.Maximized;
                }
            }
            catch { }
        }

        void SaveBounds()
        {
            try
            {
                var r = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                File.WriteAllText(BoundsFile, $"{r.X},{r.Y},{r.Width},{r.Height}" + (WindowState == FormWindowState.Maximized ? ",max" : ""));
            }
            catch { }
        }
    }
}
