"""Build R1 Karaoke bản thử (một APK cho cả loa lẫn điện thoại) không cần Gradle.
Dùng chung khóa ký với app điện thoại. Kết quả: dist\\R1Karaoke.apk (điện thoại); thêm "loa": dist\\R1Karaoke-loa.apk, kèm lib từ jni/fast.c
"""
import os, pathlib, shutil, subprocess, sys, zipfile

LOA = sys.argv[1:] == ["loa"]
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
(OUT / "gen").mkdir()
ws = HERE.parent / "r1link-app" / "src" / "com" / "example" / "qzplay" / "r1link" / "Ws.java"       # dùng chung với R1 Link
(OUT / "gen" / "Ws.java").write_text(ws.read_text(encoding="utf-8").replace("package com.example.qzplay.r1link;", "package com.example.qzplay.r1karaoke;"), encoding="utf-8")
sources = [str(p) for p in (HERE / "src").rglob("*.java")] + [str(OUT / "gen" / "Ws.java")]
run("javac", "-encoding", "UTF-8", "-source", "8", "-target", "8", "-bootclasspath", JAR, "-classpath",
    BT / "core-lambda-stubs.jar", "-Xlint:-options", "-d", OUT / "classes", *sources)
run(tool("d8"), "--release", "--min-api", "21", "--lib", JAR, "--output", OUT,
    *[str(p) for p in (OUT / "classes").rglob("*.class")])
shutil.copy(OUT / "base.apk", OUT / "unsigned.apk")
with zipfile.ZipFile(OUT / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as z:
    z.write(OUT / "classes.dex", "classes.dex")
    if LOA:      # bản điện thoại không kèm thư viện 32 bit, máy chỉ có 64 bit sẽ từ chối cài
        z.write(HERE / "lib" / "armeabi-v7a" / "libfast.so", "lib/armeabi-v7a/libfast.so")
run(tool("zipalign"), "-f", "-p", "4", OUT / "unsigned.apk", OUT / "aligned.apk")
apk = DIST / ("R1Karaoke-loa.apk" if LOA else "R1Karaoke.apk")
run(tool("apksigner"), "sign", "--ks", KS / "r1.jks", "--ks-key-alias", "r1", "--ks-pass", f"file:{KS / 'pass.txt'}",
    "--out", apk, OUT / "aligned.apk")
run(tool("apksigner"), "verify", apk)
print("built", apk, apk.stat().st_size, "bytes")
