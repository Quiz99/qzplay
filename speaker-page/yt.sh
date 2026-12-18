#!/system/bin/sh
# YouTube on the speaker page through the TriTue player and the speaker's own DLNA renderer.
#   GET  cgi-bin/yt?a=state              -> {"success":true,"state":"PLAYING","position":12,"duration":213}
#   POST cgi-bin/yt?a=play   body v=ID   -> Home Assistant asks the TriTue player for the stream and sends it to the
#                                           speaker over DLNA (webhook automation "R1 Play Music")
#   POST cgi-bin/yt?a=pause|resume|stop  /  a=seek body t=SECONDS
# AI BOX extracts YouTube with an outdated NewPipe ("No audio streams available"); yt-dlp on the player still works.
BB=/system/bin/busybox
DATA=/sdcard/playmusic/data
HA=YOUR_SERVER_IP:8123

out() { $BB printf 'Content-Type: application/json\r\nCache-Control: no-store\r\n\r\n%s\n' "$1"; exit 0; }
fail() { out "{\"success\":false,\"message\":\"$1\"}"; }

action=$($BB printf '%s' "$QUERY_STRING" | $BB sed -n 's/^a=\([a-z]*\).*/\1/p')
body=""
if [ "$REQUEST_METHOD" = POST ] && [ -n "$CONTENT_LENGTH" ] && [ "$CONTENT_LENGTH" -le 512 ] 2>/dev/null; then
  body=$($BB head -c "$CONTENT_LENGTH")
fi
# v / t come in the form body or in the address (the phone app can only pass GET requests on to the speaker)
value() { $BB printf '&%s&%s' "$body" "$QUERY_STRING" | $BB sed -n "s/.*&$1=\([^&]*\).*/\1/p" | $BB head -n 1; }

# the renderer moves to a random port every time it stops: find the one its process listens on now
dlna_port() {
  pid=$(ps | $BB awk '/speaker.player:DlnaPlayer/{print $2; exit}')
  [ -n "$pid" ] || return 1
  for i in $(ls -l /proc/$pid/fd 2>/dev/null | $BB grep -o 'socket:\[[0-9]*\]' | $BB grep -o '[0-9]*'); do
    hex=$(cat /proc/net/tcp /proc/net/tcp6 | $BB awk -v i="$i" '$4=="0A" && $10==i {split($2,a,":"); print a[2]; exit}')
    [ -n "$hex" ] && [ "$hex" != 138C ] && { $BB printf '%d' "0x$hex"; return 0; }
  done
  return 1
}

MAC=$($BB tr -d ":\n" < /sys/class/net/wlan0/address | $BB tr "ABCDEF" "abcdef")
soap() { # action inner-xml -> response body
  port=$(dlna_port) || return 1
  env="<?xml version=\"1.0\" encoding=\"utf-8\"?><s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\"><s:Body><u:$1 xmlns:u=\"urn:schemas-upnp-org:service:AVTransport:1\"><InstanceID>0</InstanceID>$2</u:$1></s:Body></s:Envelope>"
  $BB printf 'POST /AVTransport/%s/control.xml HTTP/1.0\r\nHost: 127.0.0.1:%s\r\nContent-Type: text/xml; charset="utf-8"\r\nSOAPAction: "urn:schemas-upnp-org:service:AVTransport:1#%s"\r\nContent-Length: %s\r\n\r\n%s' \
    "$MAC" "$port" "$1" "${#env}" "$env" | $BB nc -w 15 127.0.0.1 "$port"
}

seconds() { $BB printf '%s' "$1" | $BB awk -F: 'NF==3 {print $1*3600+$2*60+int($3); exit} {print 0}'; }

# R1 Link's own player on this speaker (1.9+): works in any network, the stream comes through R1 Hub
own() { $BB printf 'GET /?a=%s&v=%s&t=%s HTTP/1.0\r\n\r\n' "$1" "$2" "$3" | $BB nc -w 35 127.0.0.1 8096 2>/dev/null | $BB tail -n 1; }
pass() { [ -n "$1" ] || fail "Loa chưa chạy R1 Link"; out "$1"; }
# mã video đang phát (ghi lúc phát): trang mở giữa chừng biết bài nào, có ảnh bìa và xem được hình
withv() {
  vid=$(cat "$DATA/now.v" 2>/dev/null)
  if $BB printf '%s' "$vid" | $BB grep -qxE '[A-Za-z0-9_-]{11}'; then $BB printf '%s' "$1" | $BB sed "s/^{/{\"video\":\"$vid\",/"
  else $BB printf '%s' "$1"; fi
}

case "$action" in
  state)
    s=$(own state)
    case "$s" in *'"PLAYING"'*|*'"PAUSED_PLAYBACK"'*|*'"TRANSITIONING"'*) out "$(withv "$s")" ;; esac
    [ -s "$DATA/ha.webhook" ] || pass "$s"
    t=$(soap GetTransportInfo "") || pass "$s"   # the firmware's DLNA renderer sometimes stops listening
    [ -n "$t" ] || pass "$s"
    p=$(soap GetPositionInfo "")
    st=$($BB printf '%s' "$t" | $BB sed -n 's/.*<CurrentTransportState>\([A-Z_]*\)<.*/\1/p')
    pos=$(seconds "$($BB printf '%s' "$p" | $BB sed -n 's/.*<RelTime>\([0-9:]*\)<.*/\1/p')")
    dur=$(seconds "$($BB printf '%s' "$p" | $BB sed -n 's/.*<TrackDuration>\([0-9:]*\)<.*/\1/p')")
    out "$(withv "{\"success\":true,\"state\":\"${st:-UNKNOWN}\",\"position\":${pos:-0},\"duration\":${dur:-0}}")" ;;
  play|pause|resume|stop|seek)
    # Commands go through Home Assistant: AutoDLNA ignores control requests sent from the speaker itself
    # (SetAVTransportURI from 127.0.0.1 or the speaker's own LAN address: 500 Action Failed), and HA holds the
    # TriTue player token. The webhook is local_only; its id stays here, outside the web root.
    hook=$(cat "$DATA/ha.webhook" 2>/dev/null)
    v=$(value v); t=$(value t)
    [ "$action" = play ] && $BB printf '%s' "$v" | $BB grep -qxE '[A-Za-z0-9_-]{11}' && $BB printf '%s' "$v" > "$DATA/now.v"
    # "own" holds the player that has the song: commands go where it plays
    if [ -z "$hook" ] || { [ "$action" != play ] && own state | $BB grep -qE '"(PLAYING|PAUSED_PLAYBACK|TRANSITIONING)"'; }; then
      pass "$(own "$action" "$v" "$t")"
    fi
    # R1 Link's player first: Home Assistant answers 200 even when its DLNA device is gone, and then nothing is heard.
    # Home Assistant only when R1 Link is not there. (A cast that is playing is paused by audio focus.)
    if [ "$action" = play ]; then
      s=$(own play "$v" "")
      [ -n "$s" ] && out "$s"
    fi
    form="a=$action"
    if [ "$action" = play ]; then
      v=$(value v)
      $BB printf '%s' "$v" | $BB grep -qxE '[A-Za-z0-9_-]{11}' || fail "Ma video khong hop le"
      form="$form&v=$v"
    elif [ "$action" = seek ]; then
      t=$(value t)
      $BB printf '%s' "$t" | $BB grep -qxE '[0-9]{1,6}' || fail "Vi tri khong hop le"
      form="$form&t=$t"
    fi
    reply=$($BB printf 'POST /api/webhook/%s HTTP/1.0\r\nHost: %s\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: %s\r\n\r\n%s' \
      "$hook" "$HA" "${#form}" "$form" | $BB nc -w 20 ${HA%:*} ${HA#*:} | $BB head -n 1)
    [ -z "$reply" ] && [ "$action" = play ] && pass "$(own play "$v" "")"   # Home Assistant out of reach
    case "$reply" in *" 200 "*) out '{"success":true}' ;; *) fail "Home Assistant khong nhan lenh" ;; esac ;;
  *) fail "Lenh khong duoc phep" ;;
esac
