// Dò loa trong mạng: quét cả dải mạng của máy (theo mặt nạ mạng, tối đa 65 534 địa chỉ, gần máy trước),
// nhận diện bằng cổng: AI BOX mở 8082, kèm 8080 (cổng lệnh) hoặc 8090 (trang QZPLAY trên loa).
// Mã loa = MAC (bảng ARP của Windows). Ở nhà có R1 Hub thì lấy thêm tên loa từ danh sách của hub.
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace QZPLAY
{
    sealed class Speaker
    {
        public string Ip, Id, Name, Mac;
        public bool Page;   // có trang QZPLAY (cổng 8090)
    }

    static class Scanner
    {
        const int MaxHosts = 65534;
        public const string HubList = "http://YOUR_SERVER_IP:8100/r1/speakers.json";

        public static async Task<bool> Open(string ip, int port, int ms)
        {
            using (var c = new TcpClient())
            {
                try
                {
                    var t = c.ConnectAsync(ip, port);
                    return await Task.WhenAny(t, Task.Delay(ms)) == t && c.Connected;
                }
                catch { return false; }
            }
        }

        /// <summary>Các địa chỉ cần quét, gần máy này trước.</summary>
        public static List<IPAddress> Hosts()
        {
            var all = new List<IPAddress>();
            var seen = new HashSet<uint>();
            foreach (var ni in NetworkInterface.GetAllNetworkInterfaces())
            {
                if (ni.OperationalStatus != OperationalStatus.Up || ni.NetworkInterfaceType == NetworkInterfaceType.Loopback
                    || ni.NetworkInterfaceType == NetworkInterfaceType.Tunnel) continue;
                foreach (var a in ni.GetIPProperties().UnicastAddresses)
                {
                    if (a.Address.AddressFamily != AddressFamily.InterNetwork || a.IPv4Mask == null) continue;
                    uint ip = ToUint(a.Address), mask = ToUint(a.IPv4Mask);
                    if (!Private(ip) || mask == 0) continue;
                    uint net = ip & mask, bcast = net | ~mask;
                    if (bcast - net < 2) continue;
                    // quá lớn thì lấy 65 534 địa chỉ quanh máy
                    uint lo = net + 1, hi = bcast - 1;
                    if (hi - lo + 1 > MaxHosts) { lo = Math.Max(lo, ip > MaxHosts / 2 ? ip - MaxHosts / 2 : lo); hi = Math.Min(hi, lo + MaxHosts - 1); }
                    var list = new List<uint>();
                    for (uint h = lo; h <= hi && h != 0; h++) if (h != ip && seen.Add(h)) list.Add(h);
                    all.AddRange(list.OrderBy(h => h > ip ? h - ip : ip - h).Select(FromUint));
                }
            }
            return all;
        }

        public static async Task<List<Speaker>> Scan(Action<int, int, int> progress, CancellationToken stop)
        {
            var hosts = Hosts();
            var found = new ConcurrentDictionary<string, Speaker>();
            int done = 0;
            var gate = new SemaphoreSlim(400);
            var tasks = hosts.Select(async h =>
            {
                await gate.WaitAsync(stop).ConfigureAwait(false);
                try
                {
                    string ip = h.ToString();
                    if (stop.IsCancellationRequested) return;
                    if (await Open(ip, 8082, 450).ConfigureAwait(false))
                    {
                        bool page = await Open(ip, 8090, 900).ConfigureAwait(false);
                        bool shell = page || await Open(ip, 8080, 900).ConfigureAwait(false);
                        if (page || shell) found[ip] = new Speaker { Ip = ip, Page = page };
                    }
                }
                finally
                {
                    gate.Release();
                    int n = Interlocked.Increment(ref done);
                    if (n % 64 == 0 || n == hosts.Count) progress?.Invoke(n, hosts.Count, found.Count);
                }
            }).ToList();
            try { await Task.WhenAll(tasks).ConfigureAwait(false); } catch (OperationCanceledException) { }
            var result = found.Values.ToList();
            foreach (var s in result) Name(s);
            return result.OrderBy(s => ToUint(IPAddress.Parse(s.Ip))).ToList();
        }

        /// <summary>Loa R1 Hub biết (chỉ ở nhà có máy chủ); rỗng nếu không có.</summary>
        public static List<Speaker> FromHub()
        {
            var list = new List<Speaker>();
            try
            {
                var req = (HttpWebRequest)WebRequest.Create(HubList);
                req.Timeout = 1500; req.ReadWriteTimeout = 1500;
                string json;
                using (var r = req.GetResponse()) using (var sr = new System.IO.StreamReader(r.GetResponseStream())) json = sr.ReadToEnd();
                foreach (Match m in Regex.Matches(json, "\\{[^{}]*\\}"))
                {
                    string Get(string k) => Regex.Match(m.Value, "\"" + k + "\"\\s*:\\s*\"([^\"]*)\"").Groups[1].Value;
                    string ip = Get("ip");
                    if (!Regex.IsMatch(ip, @"^\d{1,3}(\.\d{1,3}){3}$")) continue;
                    list.Add(new Speaker { Ip = ip, Id = Get("id"), Name = Get("name") });
                }
            }
            catch { }
            return list;
        }

        static void Name(Speaker s)
        {
            s.Mac = Mac(s.Ip);
            if (s.Mac != null)
            {
                string tail = s.Mac.Replace(":", "").ToUpperInvariant();
                s.Id = "r1_" + tail.ToLowerInvariant();
                s.Name = "Phicomm R1 " + tail.Substring(8);
            }
            else { s.Id = "ip_" + s.Ip; s.Name = "Loa " + s.Ip; }
        }

        [DllImport("iphlpapi.dll")] static extern int SendARP(uint dest, uint src, byte[] mac, ref int len);

        static string Mac(string ip)
        {
            try
            {
                var b = new byte[6]; int len = 6;
                if (SendARP(BitConverter.ToUInt32(IPAddress.Parse(ip).GetAddressBytes(), 0), 0, b, ref len) != 0 || len != 6) return null;
                return string.Join(":", b.Select(x => x.ToString("x2")));
            }
            catch { return null; }
        }

        static bool Private(uint ip) =>
            (ip >> 24) == 10 || (ip >> 20) == (172 << 4 | 1) || (ip >> 16) == (192 << 8 | 168) || (ip >> 22) == (100 << 2 | 1); // 100.64/10 (CGNAT, Tailscale)

        static uint ToUint(IPAddress a) { var b = a.GetAddressBytes(); return (uint)(b[0] << 24 | b[1] << 16 | b[2] << 8 | b[3]); }
        static IPAddress FromUint(uint v) => new IPAddress(new[] { (byte)(v >> 24), (byte)(v >> 16), (byte)(v >> 8), (byte)v });
    }
}
