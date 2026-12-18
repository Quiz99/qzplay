"""Build R1 Link (dịch vụ trên loa) không cần Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
Dùng chung khóa ký với app điện thoại (..\\..\\android\\keystore). Kết quả: dist\\R1Link.apk
"""
import os, pathlib, shutil, subprocess, sys, zipfile

HERE = pathlib.Path(__file__).resolve().parent
SDK = pathlib.Path(os.environ.get("ANDROID_HOME") or pathlib.Path(os.environ["LOCALAPPDATA"]) / "Android" / "Sdk")
BT = SDK / "build-tools" / "34.0.0"
JAR = SDK / "platforms" / "android-34" / "android.jar"
OUT, DIST = HERE / "build", HERE / "dist"
KS = HERE.parent / "android" / "keystore"


def run(*cmd):
    print(">", " ".join(str(c) for c in cmd[:2]), "...")
    subprocess.run([str(c) for c in cmd], check=True)


def tool(name):
    for ext in ("", ".exe", ".bat"):
        if (BT / (name + ext)).exists():
            return BT / (name + ext)
    sys.exit(f"missing {name}")


shutil.rmtree(OUT, ignore_errors=True)
(OUT / "classes").mkdir(parents=True)
DIST.mkdir(exist_ok=True)
run(tool("aapt2"), "link", "-I", JAR, "--manifest", HERE / "AndroidManifest.xml", "-o", OUT / "base.apk")
sources = [str(p) for p in (HERE / "src").rglob("*.java")]
run("javac", "-encoding", "UTF-8", "-source", "8", "-target", "8", "-bootclasspath", JAR, "-classpath",
    BT / "core-lambda-stubs.jar", "-Xlint:-options", "-d", OUT / "classes", *sources)
run(tool("d8"), "--release", "--min-api", "21", "--lib", JAR, "--output", OUT,
    *[str(p) for p in (OUT / "classes").rglob("*.class")])
shutil.copy(OUT / "base.apk", OUT / "unsigned.apk")
with zipfile.ZipFile(OUT / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as z:
    z.write(OUT / "classes.dex", "classes.dex")
run(tool("zipalign"), "-f", "-p", "4", OUT / "unsigned.apk", OUT / "aligned.apk")
apk = DIST / "R1Link.apk"
run(tool("apksigner"), "sign", "--ks", KS / "r1.jks", "--ks-key-alias", "r1", "--ks-pass", f"file:{KS / 'pass.txt'}",
    "--out", apk, OUT / "aligned.apk")
run(tool("apksigner"), "verify", apk)
print("built", apk, apk.stat().st_size, "bytes")
