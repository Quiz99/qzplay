"""Install or start the Play Media page on the speaker (port 8090), through the AI BOX shell (WebSocket :8080).

  python build_and_install.py            build icons, upload the files, (re)start the web server
  python build_and_install.py start      only start the web server (needed after the speaker reboots)
  python build_and_install.py stop       stop the web server
  python build_and_install.py --loa YOUR_SPEAKER_IP ...   another speaker address

The page talks to AI BOX directly from the browser (WebSockets :8082 and :8080), so the speaker needs no gateway.
AI BOX has no password: this script needs none either. Needs `pip install websockets`.
"""
import asyncio, base64, hashlib, json, os, pathlib, re, subprocess, sys, urllib.request

import websockets

HERE = pathlib.Path(__file__).parent
SPEAKER_IP = os.environ.get("SPEAKER_IP", "YOUR_SPEAKER_IP")
ROOT = "/sdcard/playmusic"  # AI BOX runs its shell as "system", which may write here
BB = "/system/bin/busybox"
PORT = 8090
CHUNK = 12000  # characters of base64 per shell command (20 000 was tried and works)


class Shell:
    """One AI BOX WebSocket; each command waits for its own answer."""

    def __init__(self, ws):
        self.ws = ws
        self.n = 0

    async def run(self, command, allow_fail=False):
        self.n += 1
        tag = f"pm{self.n}"
        await self.ws.send(json.dumps({"type": "shell", "type_id": tag, "shell": command}))
        while True:
            reply = json.loads(await asyncio.wait_for(self.ws.recv(), 60))
            if reply.get("type") == "shell" and reply.get("type_id") == tag:
                break
        text = str(reply.get("data") or "")
        # AI BOX answers "<command>,exitCode: N\r\n<output>"
        match = re.search(r",exitCode: (-?\d+)\r?\n?", text)
        code = int(match.group(1)) if match else -1
        out = text[match.end():].strip() if match else text
        if code != 0 and not allow_fail:
            sys.exit(f"speaker command failed (exit {code}): {command[:80]}\n{out[:400]}")
        return out


APK = HERE.parent / "android" / "dist" / "PlayMusicR1.apk"


def app_version():
    """What the phone app compares with its own version to offer an update (from android/AndroidManifest.xml)."""
    manifest = (HERE.parent / "android" / "AndroidManifest.xml").read_text(encoding="utf-8")
    code = int(re.search(r'versionCode="(\d+)"', manifest).group(1))
    name = re.search(r'versionName="([^"]+)"', manifest).group(1)
    return json.dumps({"versionCode": code, "versionName": name}).encode()


def build_icons(card):
    """Bundle the Material Design icons the card uses, so the page needs no icon CDN."""
    names = sorted(set(re.findall(r"mdi:([a-z0-9-]+)", card)))
    paths = {}
    for name in names:
        url = f"https://cdn.jsdelivr.net/npm/@mdi/svg@7.4.47/svg/{name}.svg"
        with urllib.request.urlopen(url, timeout=30) as response:
            paths[name] = re.search(r'<path d="([^"]+)"', response.read().decode()).group(1)
    return """customElements.define("ha-icon", class extends HTMLElement {
  static get observedAttributes() { return ["icon"]; }
  connectedCallback() { this.draw(); }
  attributeChangedCallback() { this.draw(); }
  draw() {
    const path = R1_ICON_PATHS[(this.getAttribute("icon") || "").replace("mdi:", "")] || "";
    this.style.display = "inline-flex";
    this.style.flex = "none";
    this.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)"><path d="${path}"/></svg>`;
  }
});
""".replace("customElements", f"const R1_ICON_PATHS = {json.dumps(paths)};\ncustomElements", 1)


async def push(shell, path, content):
    data = base64.b64encode(content).decode()
    await shell.run(f"{BB} rm -f {path}.b64")
    for i in range(0, len(data), CHUNK):
        await shell.run(f"echo '{data[i:i + CHUNK]}' >> {path}.b64")
    await shell.run(f"{BB} base64 -d {path}.b64 > {path}.new && {BB} rm {path}.b64")
    got = (await shell.run(f"{BB} sha256sum {path}.new")).split()[0]
    if got != hashlib.sha256(content).hexdigest():
        sys.exit(f"checksum mismatch for {path}")
    await shell.run(f"{BB} mv {path}.new {path}")
    print(f"  {path.removeprefix(ROOT)}  {len(content)} bytes, checksum ok")


async def stop(shell):
    # only the web server this script starts
    await shell.run(f"{BB} pkill -f 'busybox httpd -p {PORT}'", allow_fail=True)


async def start(shell):
    await stop(shell)
    await shell.run(f"{BB} httpd -p {PORT} -h {ROOT}/www -c {ROOT}/httpd.conf")
    await asyncio.sleep(1)
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f"http://{SPEAKER_IP}:{PORT}/", timeout=15) as r:
            ok = b"QZPLAY" in r.read()
    except OSError:
        ok = False
    print(f"web server started: http://{SPEAKER_IP}:{PORT}/" if ok else
          "the web server did not answer (send this line and the lines above to the assistant)")


def ha_webhook():
    """Id of the Home Assistant webhook that plays YouTube through the TriTue player (never printed).
    Order: HA_WEBHOOK env (full value), else read a file on the server over SSH when QZPLAY_SSH_HOST and
    QZPLAY_WEBHOOK_FILE are set. Empty when neither is available."""
    direct = os.environ.get("HA_WEBHOOK", "").strip()
    if direct:
        return direct
    host, path = os.environ.get("QZPLAY_SSH_HOST", ""), os.environ.get("QZPLAY_WEBHOOK_FILE", "")
    if not host or not path:
        return ""
    try:
        r = subprocess.run(["ssh", "-n", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", host, f"cat {path}"],
                           capture_output=True, timeout=30)
        return r.stdout.decode().strip()
    except (OSError, subprocess.TimeoutExpired):
        return ""


def build_files():
    card = (HERE.parent / "card" / "r1-youtube-card.js").read_text(encoding="utf-8")
    icons = build_icons(card + (HERE / "app.js").read_text(encoding="utf-8").replace('"icon", "', '"'))
    (HERE / "icons.js").write_text(icons, encoding="utf-8", newline="\n")
    unix = lambda name: (HERE / name).read_text(encoding="utf-8").replace("\r\n", "\n").encode()
    return {
        # *.sh run through the shell: /sdcard cannot hold executable files and SELinux forbids running them from /data
        f"{ROOT}/httpd.conf": b".js:application/javascript\n.html:text/html\n.json:application/json\n.png:image/png\n.apk:application/vnd.android.package-archive\n*.sh:/system/bin/sh\n",
        f"{ROOT}/www/index.html": unix("index.html"),
        f"{ROOT}/www/icons.js": icons.encode(),
        f"{ROOT}/www/card.js": card.encode(),
        f"{ROOT}/www/app.js": unix("app.js"),
        f"{ROOT}/www/manifest.json": unix("manifest.json"),
        f"{ROOT}/www/yt.sh": unix("yt.sh"),
        **{f"{ROOT}/www/app-{s}.png": (HERE / f"app-{s}.png").read_bytes() for s in (180, 192, 512)},
        # the phone app (android/build_apk.py), downloadable at http://<loa>:8090/PlayMusicR1.apk
        **({f"{ROOT}/www/PlayMusicR1.apk": APK.read_bytes(), f"{ROOT}/www/app-version.json": app_version()} if APK.exists() else {}),
    }


async def main(action):
    files = build_files() if action == "install" else None  # icons come from a CDN: done before the speaker socket opens
    hook = ha_webhook() if action == "install" else ""
    async with websockets.connect(f"ws://{SPEAKER_IP}:8080", open_timeout=10, max_size=None) as ws:
        shell = Shell(ws)
        if action == "stop":
            await stop(shell)
            print("web server stopped")
        elif action == "start":
            await start(shell)
        elif action == "install":
            await shell.run(f"{BB} mkdir -p {ROOT}/www {ROOT}/data")
            for path, content in files.items():
                await push(shell, path, content)
            await shell.run(f"{BB} rm -f {ROOT}/data/tritue.token {ROOT}/data/last_soap_*.txt {ROOT}/www/cgi-bin/yt")
            if hook:
                # YouTube through Home Assistant -> TriTue player -> DLNA: the webhook id stays outside the web root
                await push(shell, f"{ROOT}/data/ha.webhook", hook.encode())
            else:
                print("  no Home Assistant webhook id (SSH to the hub server failed): YouTube stays on AI BOX")
            await start(shell)
        else:
            sys.exit(__doc__)


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--loa" in args:
        i = args.index("--loa")
        SPEAKER_IP = args[i + 1]
        del args[i:i + 2]
    asyncio.run(main(args[0] if args else "install"))
