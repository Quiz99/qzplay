"""Build Play Media R1 (phone app) without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.

Needs the Android SDK (build-tools 34.0.0, platform android-34) in %LOCALAPPDATA%\\Android\\Sdk and JDK 17.
The signing key is made once in keystore\\ (its password is kept in keystore\\pass.txt, next to it; do not share).
Result: dist\\PlayMusicR1.apk          (python build_apk.py)       full edition: page from the speaker, controls it
        dist\\PlayMusicUser.apk        (python build_apk.py user)  user edition: YouTube on the phone only, no speaker
"""
import os, pathlib, secrets, shutil, subprocess, sys, zipfile

HERE = pathlib.Path(__file__).resolve().parent
SDK = pathlib.Path(os.environ.get("ANDROID_HOME") or pathlib.Path(os.environ["LOCALAPPDATA"]) / "Android" / "Sdk")
BT = SDK / "build-tools" / "34.0.0"
JAR = SDK / "platforms" / "android-34" / "android.jar"
USER = len(sys.argv) > 1 and sys.argv[1] == "user"
FLAVOR = dict(package="com.example.qzplay.r1user", label="QZPLAY Lite", apk="PlayMusicUser.apk", page_host="YOUR_USER_DOMAIN",
              host="YOUR_SERVER_IP", port=8100, target="máy chủ") if USER else \
         dict(package="com.example.qzplay.r1playmusic", label="QZPLAY", apk="PlayMusicR1.apk", page_host="YOUR_LOA_DOMAIN",
              host="YOUR_SPEAKER_IP", port=8090, target="loa")
OUT = HERE / ("build-user" if USER else "build")
DIST = HERE / "dist"
KS = HERE / "keystore"


def run(*cmd):
    print(">", " ".join(str(c) for c in cmd[:3]), "...")
    subprocess.run([str(c) for c in cmd], check=True)


def tool(name):
    for ext in ("", ".exe", ".bat"):
        p = BT / (name + ext)
        if p.exists():
            return p
    sys.exit(f"missing {name} in {BT}")


if not JAR.exists():
    sys.exit(f"Android SDK not found: {JAR}")
shutil.rmtree(OUT, ignore_errors=True)
(OUT / "res").mkdir(parents=True)
(OUT / "gen").mkdir()
(OUT / "classes").mkdir()
DIST.mkdir(exist_ok=True)

# resources + manifest
run(tool("aapt2"), "compile", "--dir", HERE / "res", "-o", OUT / "res.zip")
manifest = (HERE / "AndroidManifest.xml").read_text(encoding="utf-8").replace(
    'android:label="QZPLAY"', f'android:label="{FLAVOR["label"]}"')
(OUT / "AndroidManifest.xml").write_text(manifest, encoding="utf-8")
run(tool("aapt2"), "link", "-I", JAR, "--manifest", OUT / "AndroidManifest.xml", "-o", OUT / "base.apk",
    "--java", OUT / "gen", "--custom-package", "com.example.qzplay.r1playmusic",
    "--rename-manifest-package", FLAVOR["package"], OUT / "res.zip")
(OUT / "gen" / "Flavor.java").write_text(f"""package com.example.qzplay.r1playmusic;
final class Flavor {{
    static final String PAGE_HOST = "{FLAVOR['page_host']}";
    static final String DEFAULT_HOST = "{FLAVOR['host']}";
    static final int PORT = {FLAVOR['port']};
    static final String APK = "{FLAVOR['apk']}";
    static final String TARGET = "{FLAVOR['target']}";
}}
""", encoding="utf-8")

# the WebSocket client is shared with R1 Link
ws = HERE.parent / "r1link-app" / "src" / "com" / "example" / "qzplay" / "r1link" / "Ws.java"
(OUT / "gen" / "Ws.java").write_text(ws.read_text(encoding="utf-8").replace("package com.example.qzplay.r1link;", "package com.example.qzplay.r1playmusic;"), encoding="utf-8")

# code
sources = [str(p) for p in (HERE / "src").rglob("*.java")] + [str(p) for p in (OUT / "gen").rglob("*.java")]
run("javac", "-encoding", "UTF-8", "-source", "8", "-target", "8", "-bootclasspath", JAR, "-classpath", BT / "core-lambda-stubs.jar", "-Xlint:-options",
    "-d", OUT / "classes", *sources)
classes = [str(p) for p in (OUT / "classes").rglob("*.class")]
run(tool("d8"), "--release", "--min-api", "21", "--lib", JAR, "--output", OUT, *classes)

# apk = resources + classes.dex
shutil.copy(OUT / "base.apk", OUT / "unsigned.apk")
with zipfile.ZipFile(OUT / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as z:
    z.write(OUT / "classes.dex", "classes.dex")
run(tool("zipalign"), "-f", "-p", "4", OUT / "unsigned.apk", OUT / "aligned.apk")

# signing key (made once)
KS.mkdir(exist_ok=True)
pw_file = KS / "pass.txt"
if not (KS / "r1.jks").exists():
    pw_file.write_text(secrets.token_urlsafe(24), encoding="ascii")
    run("keytool", "-genkeypair", "-keystore", KS / "r1.jks", "-alias", "r1", "-keyalg", "RSA", "-keysize", "2048",
        "-validity", "10000", "-storepass:file", pw_file, "-keypass:file", pw_file, "-dname", "CN=Play Music R1")
apk = DIST / FLAVOR["apk"]
run(tool("apksigner"), "sign", "--ks", KS / "r1.jks", "--ks-key-alias", "r1", "--ks-pass", f"file:{pw_file}", "--out", apk, OUT / "aligned.apk")
run(tool("apksigner"), "verify", apk)
print("built", apk, apk.stat().st_size, "bytes")
