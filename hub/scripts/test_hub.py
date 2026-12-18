"""Thử R1 Hub v2 trong mạng nhà (chạy trong container hub): ghép -> đăng nhập -> relay -> yt -> gỡ ghép.
Không in token / mã ghép."""
import asyncio, json, os, sys, time, aiohttp
HUB = os.environ.get("HUB", "http://127.0.0.1:8102")
LOA = os.environ.get("LOA", "YOUR_SPEAKER_IP")

async def main():
    async with aiohttp.ClientSession() as s:
        code = await (await s.get(f"http://{LOA}:8091/pair")).json()
        rid = code["id"]
        r = await s.post(f"{HUB}/api/pair", json={"id": rid, "code": "000000" if code["code"] != "000000" else "111111", "name": "test"})
        print("pair wrong code ->", r.status)
        r = await s.post(f"{HUB}/api/pair", json={"id": rid, "code": code["code"], "name": "test-claude"})
        print("pair ->", r.status)
        token = (await r.json())["token"]
        r = await s.post(f"{HUB}/api/pair", json={"id": rid, "code": code["code"], "name": "x"})
        print("reuse code ->", r.status)
        r = await s.post(f"{HUB}/api/login", headers={"Authorization": "Bearer " + token})
        print("login ->", r.status, (await r.json())["speakers"])
        sid = r.cookies["r1s"].value
        hdr = {"Cookie": "r1s=" + sid}
        r = await s.post(f"{HUB}/api/login", headers={"Authorization": "Bearer wrong"})
        print("login wrong token ->", r.status)
        t0 = time.time()
        async with s.ws_connect(f"{HUB}/ws/{rid}/8080", headers=hdr) as ws:
            await ws.send_str(json.dumps({"type": "shell", "type_id": "x", "shell": "id"}))
            await ws.send_str(json.dumps({"type": "get_info"}))
            got = []
            try:
                while True:
                    m = await asyncio.wait_for(ws.receive(), 6)
                    if m.type != aiohttp.WSMsgType.TEXT: break
                    d = json.loads(m.data); got.append(d.get("type"))
                    if d.get("type") == "get_info" and len(got) == 1: print(f"get_info reply in {time.time()-t0:.2f}s, keys:", sorted(d)[:8])
            except asyncio.TimeoutError:
                pass
            print("8080 replies:", got, "| shell reply seen:", "shell" in got)
        async with s.ws_connect(f"{HUB}/ws/{rid}/8082", headers=hdr) as ws:
            t0 = time.time()
            await ws.send_str(json.dumps({"action": "search_songs", "query": "son tung"}))
            try:
                while True:
                    d = json.loads((await asyncio.wait_for(ws.receive(), 25)).data)
                    if d.get("type") == "search_result":
                        print(f"8082 search_result in {time.time()-t0:.1f}s, songs:", len(d.get("songs") or [])); break
            except asyncio.TimeoutError:
                print("8082 search: no result in 25s")
        r = await s.get(f"{HUB}/yt/{rid}?a=state", headers=hdr)
        print("yt state ->", r.status, (await r.text())[:120])
        r = await s.get(f"{HUB}/yt/{rid}?a=play&v=abc", headers={})
        print("yt without session ->", r.status)
        r = await s.post(f"{HUB}/api/unpair", json={"id": rid}, headers=hdr)
        print("unpair ->", r.status)
        r = await s.get(f"{HUB}/api/speakers", headers=hdr)
        print("after unpair speakers ->", r.status)

asyncio.run(main())
