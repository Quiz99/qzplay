"""Chỉ đưa bản app mới lên loa (PlayMusicR1.apk + app-version.json), không dừng trang nhạc.
  python day_app.py [ip loa]   (mặc định YOUR_SPEAKER_IP)"""
import asyncio, sys, websockets
import build_and_install as b

async def main(ip):
    apk = b.HERE.parent / "android" / "dist" / "PlayMusicR1.apk"
    async with websockets.connect(f"ws://{ip}:8080", open_timeout=10, max_size=None) as ws:
        sh = b.Shell(ws)
        await b.push(sh, f"{b.ROOT}/www/PlayMusicR1.apk", apk.read_bytes())
        await b.push(sh, f"{b.ROOT}/www/app-version.json", b.app_version())  # sau cùng: máy chỉ thấy bản mới khi apk đã đủ

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "YOUR_SPEAKER_IP"))
