"""Đóng gói cài loa R1 rồi đưa lên R1 Hub (máy chủ hub): http://YOUR_SERVER_IP:8102/setup/ và https://YOUR_DOMAIN/setup/

  python build_setup.py            dựng gói + tải lên
  python build_setup.py --lan      thêm 3 APK gốc của AI BOX (autodlna, unisound, ai-box) — chỉ phục vụ trong mạng nhà

Gói: install.sh, R1Link.apk, playmusic.tar (trang :8090), VERSION, VERSIONS, SHA256SUMS, manifest.json (cho OTA của R1 Link).
Gói không chứa bí mật: webhook HA và mật khẩu MQTT do /api/provision trả, chỉ trong mạng nhà.
"""
import hashlib, io, json, os, pathlib, re, subprocess, sys, tarfile, time

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
DIST = HERE / "dist"
SERVER = os.environ.get("QZPLAY_SSH", "YOUR_SSH_USER@YOUR_SERVER_IP")  # ssh tới máy chủ hub, dùng key
DEST = os.environ.get("QZPLAY_SETUP_DIR", "/opt/qzplay/hub/data/setup")  # thư mục setup trên máy chủ
VENDOR = pathlib.Path.home() / "Downloads" / "Update-PhicommR1-v5.2.0"


def r1link_version():
    m = (ROOT / "r1link-app" / "AndroidManifest.xml").read_text(encoding="utf-8")
    return int(re.search(r'versionCode="(\d+)"', m).group(1))


def playmusic_tar():
    sys.path.insert(0, str(ROOT / "speaker-page"))
    import build_and_install as b  # noqa: E402
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w", format=tarfile.USTAR_FORMAT) as t:
        for path, content in sorted(b.build_files().items()):
            info = tarfile.TarInfo(path.removeprefix(b.ROOT + "/"))
            info.size, info.mtime, info.mode = len(content), int(time.time()), 0o644
            t.addfile(info, io.BytesIO(content))
    return buf.getvalue()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    lan = "--lan" in sys.argv
    DIST.mkdir(exist_ok=True)
    for f in DIST.iterdir():
        f.unlink()
    version = int(time.strftime("%y%j%H%M"))  # năm, ngày trong năm, giờ, phút: tăng dần, vừa int32
    files = {
        "install.sh": (HERE / "install.sh").read_text(encoding="utf-8").replace("\r\n", "\n").encode(),
        "R1Link.apk": (ROOT / "r1link-app" / "dist" / "R1Link.apk").read_bytes(),
        "playmusic.tar": playmusic_tar(),
        "VERSION": f"{version}\n".encode(),
        "VERSIONS": f"r1link={r1link_version()}\n".encode(),
    }
    sums = "".join(f"{hashlib.sha256(d).hexdigest()}  {n}\n" for n, d in files.items())
    files["SHA256SUMS"] = sums.encode()
    manifest = {"version": version, "files": [{"name": n, "sha256": hashlib.sha256(d).hexdigest()} for n, d in files.items()]}
    files["manifest.json"] = json.dumps(manifest, indent=1).encode()
    for n, d in files.items():
        (DIST / n).write_bytes(d)
        print(f"  {n:14} {len(d):>8} bytes")
    up = [str(DIST / n) for n in files]
    subprocess.run(["ssh", SERVER, "rm -rf /tmp/r1setup && mkdir -p /tmp/r1setup/lan"], check=True)
    subprocess.run(["scp", "-q", *up, f"{SERVER}:/tmp/r1setup/"], check=True)
    if lan:
        for src, name in (("autodlna.apk", "autodlna.apk"), ("unisound.apk", "unisound.apk"), ("ai-box-plus-5-2-0.apk", "aibox.apk")):
            subprocess.run(["scp", "-q", str(VENDOR / src), f"{SERVER}:/tmp/r1setup/lan/{name}"], check=True)
    # thay cả gói một lần: mục lan/ giữ nguyên khi không --lan
    subprocess.run(["ssh", SERVER, f"sudo mkdir -p {DEST}/lan && "
                    f"(cd /tmp/r1setup && sudo find {DEST} -maxdepth 1 -type f -delete && sudo cp -f $(ls -p | grep -v /) {DEST}/) && "
                    f"([ -z \"$(ls /tmp/r1setup/lan)\" ] || sudo cp -f /tmp/r1setup/lan/* {DEST}/lan/) && "
                    f"sudo chmod -R a+rX {DEST} && rm -rf /tmp/r1setup && ls -la {DEST} {DEST}/lan"], check=True)
    print(f"gói {version} đã lên máy chủ")


if __name__ == "__main__":
    main()
