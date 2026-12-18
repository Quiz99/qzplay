#!/system/bin/sh
# Cài / cập nhật loa Phicomm R1: AI BOX (nếu loa chưa có) + R1 Link + trang Play Media (:8090) + tài khoản R1 Hub.
#
# Loa mới (qua ADB, máy tính trong mạng nhà):
#   adb connect <IP loa>:5555
#   adb shell "/system/bin/busybox wget -q -O - http://YOUR_SERVER_IP:8102/setup/install.sh | sh"
# Loa đã có AI BOX: trang quản trị R1 Hub (mục Cài loa) chạy đúng lệnh trên qua shell AI BOX.
# Loa đã có R1 Link: nút Cập nhật (OTA) — R1 Link tải gói qua HTTPS vào /sdcard/r1setup rồi chạy: sh install.sh /sdcard/r1setup
#
# Loa có AI BOX ở mạng khác: app điện thoại (cùng Wi-Fi với loa) đẩy gói sang rồi chạy: R1REMOTE=1 R1PASS=... sh install.sh /sdcard/r1setup
#
# Chạy lại bao nhiêu lần cũng được: phần nào đã đủ mới thì bỏ qua.
B=/system/bin/busybox
HUB=${R1HUB:-http://YOUR_SERVER_IP:8102}
PM=/sdcard/playmusic
D=$1
log() { echo "r1setup: $*"; }

# ---- 1. lấy gói (OTA đã tải sẵn vào $1)
if [ -z "$D" ]; then
  D=/sdcard/r1setup
  $B mkdir -p $D && cd $D || { log "không tạo được $D"; exit 1; }
  $B rm -f $D/*
  $B wget -T 20 -q -O SHA256SUMS "$HUB/setup/SHA256SUMS" || { log "không tải được gói từ $HUB"; exit 1; }
  for f in $($B awk '{print $2}' SHA256SUMS); do
    $B wget -q -O "$f" "$HUB/setup/$f" || { log "không tải được $f"; exit 1; }
  done
fi
cd $D || exit 1

# ---- đèn: vòng đèn chạy một vệt xanh trong lúc cập nhật (như AI BOX), xong nháy xanh lá, lỗi nháy đỏ
# liblight của loa ghi "<mặt nạ bóng, hex> <màu RRGGBB>" vào led_color; bóng 16..39 là vòng 24 bóng
LED=/sys/class/leds/multi_leds0/led_color
led() { [ -w $LED ] && echo "$1 $2" > $LED 2>/dev/null; }
RING="7fffff8000"
spin() {
  : > $D/.dang
  ( while [ -f $D/.dang ]; do
      for m in 6000008000 4000018000 38000 70000 e0000 1c0000 380000 700000 e00000 1c00000 3800000 7000000 e000000 1c000000 38000000 70000000 e0000000 1c0000000 380000000 700000000 e00000000 1c00000000 3800000000 7000000000; do
        [ -f $D/.dang ] || break
        led ffffffffff 000000; led $m 00b4ff; $B usleep 70000
      done
    done ) </dev/null >/dev/null 2>&1 &
}
blink() { $B rm -f $D/.dang; $B usleep 150000; for i in 1 2 3; do led $RING $1; $B usleep 300000; led ffffffffff 000000; $B usleep 250000; done; }
trap '[ -f $D/.dang ] && blink ff0000' EXIT
spin

$B sha256sum -c SHA256SUMS >/dev/null 2>&1 || { log "gói hỏng (SHA-256 sai)"; exit 1; }
log "gói $(cat VERSION 2>/dev/null) ok"

# ---- 2. AI BOX: chỉ khi loa chưa có (giống bộ cài gốc). Không bao giờ gỡ/cài lại AI BOX đang chạy.
REBOOT=
if ! pm path info.dourok.voicebot 2>/dev/null | $B grep -q package; then
  log "loa chưa có AI BOX: cài từ mạng nhà"
  settings put secure install_non_market_apps 1
  for p in airskill exceptionreporter systemtool device otaservice productiontest bugreport; do
    pm hide com.phicomm.speaker.$p >/dev/null 2>&1
  done
  for a in autodlna unisound aibox; do
    $B wget -q -O /sdcard/r1setup-$a.apk "$HUB/setup/lan/$a.apk" || { log "không tải được $a (chỉ tải được trong mạng nhà)"; exit 1; }
    pm install -r /sdcard/r1setup-$a.apk | $B tail -1
    $B rm -f /sdcard/r1setup-$a.apk
  done
  pm unhide com.phicomm.speaker.ijetty >/dev/null 2>&1
  pm unhide com.phicomm.speaker.netctl >/dev/null 2>&1
  am startservice com.phicomm.speaker.player/.EchoService >/dev/null 2>&1
  am start -n info.dourok.voicebot/.java.activities.MainActivity >/dev/null 2>&1
  REBOOT=1
fi

# ---- 3. tài khoản R1 Hub (chỉ trong mạng nhà; loa đang trực tuyến thì giữ nguyên)
$B mkdir -p $PM/www $PM/data
MAC=$(cat /sys/class/net/wlan0/address)
R=
[ -z "$R1REMOTE" ] && R=$($B wget -T 25 -q -O - "$HUB/api/provision?mac=$MAC" 2>/dev/null)
PASS=$(echo "$R" | $B sed -n 's/^pass=//p')
[ -n "$R1REMOTE" ] && PASS=$R1PASS
HOOK=$(echo "$R" | $B sed -n 's/^webhook=//p')
HOST=$(echo "$R" | $B sed -n 's/^host=//p')
[ -n "$HOOK" ] && { echo -n "$HOOK" > $PM/data/ha.webhook; log "đã nối YouTube qua Home Assistant"; }
# trả lời mà không có webhook: webhook chỉ phát ra loa khác, gỡ đi để nhạc không phát nhầm loa
[ -n "$HOST" ] && [ -z "$HOOK" ] && $B rm -f $PM/data/ha.webhook

# ---- 4. R1 Link: cài khi chưa có hoặc cũ hơn gói
have=$(dumpsys package com.example.qzplay.r1link 2>/dev/null | $B grep -m1 versionCode= | $B sed 's/.*versionCode=\([0-9]*\).*/\1/')
want=$($B grep '^r1link=' VERSIONS | $B cut -d= -f2)
if [ "${have:-0}" -lt "${want:-0}" ]; then
  log "R1 Link ${have:-chưa có} -> $want"
  pm install -r $D/R1Link.apk | $B tail -1
else
  log "R1 Link $have đã mới"
fi

# ---- 5. chạy R1 Link với tài khoản (nếu vừa cấp) và số gói
VER=$(cat VERSION 2>/dev/null)
SETHOST="--es host ${HOST:-YOUR_SERVER_IP} --ei port 1883"
[ -n "$R1REMOTE" ] && SETHOST=   # mạng khác: R1 Link tự nối qua Internet
if [ -n "$PASS" ]; then
  am startservice -n com.example.qzplay.r1link/.LinkService $SETHOST --es pass "$PASS" --ei bundle "${VER:-0}" >/dev/null 2>&1
  log "đã cấp tài khoản R1 Hub"
else
  am startservice -n com.example.qzplay.r1link/.LinkService --ei bundle "${VER:-0}" >/dev/null 2>&1
  log "giữ tài khoản R1 Hub đang có"
fi

# ---- 6. trang Play Media :8090
$B mkdir -p $PM/www $PM/data
$B tar -xf $D/playmusic.tar -C $PM && log "trang Play Media đã chép"
$B rm -f $PM/data/tritue.token $PM/data/last_soap_*.txt $PM/www/cgi-bin/yt

# ---- 7. chạy trang (R1 Link cũng tự bật lại sau khi loa khởi động lại)
$B pkill -f 'busybox httpd -p 8090' 2>/dev/null
$B httpd -p 8090 -h $PM/www -c $PM/httpd.conf && log "trang chạy ở http://$(getprop dhcp.wlan0.ipaddress):8090/"

# số gói đang cài: thẻ Home Assistant / trang loa đọc để biết có bản mới không
echo "${VER:-0}" > $PM/data/bundle
blink 00ff00
# cập nhật từ gói đã tải sẵn (OTA / app điện thoại) hoặc nút trên thẻ (R1REBOOT=1): khởi động lại để áp dụng hẳn, như AI BOX
{ [ -n "$1" ] || [ -n "$R1REBOOT" ]; } && REBOOT=1
if [ -n "$REBOOT" ]; then log "xong, khởi động lại loa để áp dụng"; sleep 2; reboot; fi
log "xong"
