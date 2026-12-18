"""Giả điện thoại: gửi luồng IM LẶNG 5 ms một gói sang loa, in số đo loa báo về. python3 do_mang.py <ip loa> <đệm ms> <giây>"""
import socket, struct, sys, time, json
ip, depth, secs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.setblocking(False)
s.sendto(b"A" + struct.pack("<ii", 0, 0) + bytes(480), (ip, 8110)); s.sendto(b"T" + bytes([depth]), (ip, 8110))
t0 = time.perf_counter(); out = []
for i in range(1, secs * 200):
    d = t0 + i * .005 - time.perf_counter()
    if d > 0: time.sleep(d)
    s.sendto(b"A" + struct.pack("<ii", i, int((time.perf_counter() - t0) * 1000)) + bytes(480), (ip, 8110))
    try: out.append(json.loads(s.recv(500)[1:]))
    except BlockingIOError: pass
mid = lambda k: sorted(x[k] for x in out[4:])[len(out[4:]) // 2]
if out: print(f"nhanh={out[-1]['nhanh']} đệm đặt {depth}: đệm thật {mid('dem')} ms, bộ đệm phát {mid('track')} ms, đệm HAL {mid('ra')} ms, rung {mid('rung')} ms | cuối: {out[-1]}")
else: print("loa không trả lời")
