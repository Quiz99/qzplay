#!/system/bin/sh
# Play Music gateway on the speaker. Only the music actions below reach VBot (127.0.0.1:8081).
# Owner sign-in: the password is checked by VBot itself, so it is always the WebUI password.
# Guest accounts (optional) belong to this page and are approved by the owner. VBot only knows the
# owner, so while guest access is in use the owner's VBot session (not the password) is kept in
# $DATA/owner, outside the web root. Guests never receive it.
BB=/system/bin/busybox
DATA=/data/data/com.vbot_client.phicommr1/files/playmusic/data
NAME=pm_session
GNAME=pm_guest
OWNER_AWAY="Chu nha can dang nhap lai"
LOCKED="Can dang nhap"

# $1: extra header line (may be empty)
head_ok() { $BB printf 'Content-Type: application/json; charset=utf-8\r\nCache-Control: no-store\r\n%b\r\n' "$1"; }
fail() { head_ok ''; $BB printf '{"success":false,"message":"%s"}' "$1"; exit 0; }
locked() { head_ok ''; $BB printf '{"success":false,"login":true,"message":"%s"}' "$LOCKED"; exit 0; }
unauthorized() { case "$1" in 'HTTP/'*' 401'*) return 0 ;; esac; return 1; }

# VBot session from this browser, kept under our own cookie name as base64
session_from_browser() {
  packed=$($BB printf '%s' "$HTTP_COOKIE" | $BB tr ';' '\n' | $BB sed -n "s/^ *$NAME=//p" | $BB head -n 1)
  case "$packed" in ''|*[!A-Za-z0-9+/=]*) return 1 ;; esac
  # drop everything that could start a new header line
  COOKIE=$($BB printf '%s' "$packed" | $BB base64 -d 2>/dev/null | $BB tr -cd 'A-Za-z0-9 _.%=;:+/|-')
  [ -n "$COOKIE" ]
}

# first line of the status stream, read with the session in $COOKIE; UNAUTHORIZED when refused
state_line() {
  $BB printf 'GET /state_stream HTTP/1.0\r\nHost: 127.0.0.1\r\nCookie: %s\r\n\r\n' "$COOKIE" |
    $BB nc 127.0.0.1 8081 | $BB sed -n -e '1{/ 401/{s/.*/UNAUTHORIZED/p;q;};}' -e '/^data:/{p;q;}'
}

post_vbot() { # path body
  $BB printf 'POST %s HTTP/1.0\r\nHost: 127.0.0.1\r\nCookie: %s\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: %s\r\n\r\n%s' "$1" "$COOKIE" "${#2}" "$2" |
    $BB nc 127.0.0.1 8081
}

umask 077
$BB mkdir -p "$DATA/users" 2>/dev/null

line_of() { $BB sed -n "${2}p" "$1" 2>/dev/null; }
digest() { $BB printf '%s' "$1" | $BB sha256sum | $BB cut -c1-64; }
random_hex() { digest "$($BB head -c 48 /dev/urandom | $BB base64)"; }
secret() {
  # written aside then moved, so a request running at the same time never reads it half written
  [ -s "$DATA/secret" ] || { random_hex > "$DATA/secret.$$" && $BB mv "$DATA/secret.$$" "$DATA/secret"; }
  line_of "$DATA/secret" 1
}
password_hash() { # salt name password
  h="$1|$2|$3"; i=0
  while [ $i -lt 20 ]; do h=$(digest "$1|$h"); i=$((i+1)); done
  $BB printf '%s' "$h"
}
good_name() {
  case "$1" in ''|*[!a-z0-9_]*) return 1 ;; esac
  [ ${#1} -ge 3 ] && [ ${#1} -le 20 ]
}
# user file lines: salt, password hash, status (pending|approved|blocked), version
save_user() { # name salt hash status version
  $BB printf '%s\n%s\n%s\n%s\n' "$2" "$3" "$4" "$5" > "$DATA/users/.new$$" && $BB mv "$DATA/users/.new$$" "$DATA/users/$1" # one temp file per request: two sign-ups at once must not swap passwords
}
user_names() { $BB ls "$DATA/users" 2>/dev/null; }
count_users() { # status, or empty for all
  n=0
  for u in $(user_names); do
    if [ -z "$1" ] || [ "$(line_of "$DATA/users/$u" 3)" = "$1" ]; then n=$((n+1)); fi
  done
  $BB printf '%s' $n
}
# settings lines: registration open, guests may change volume, highest guest volume, invite code
load_settings() {
  OPEN=$(line_of "$DATA/settings" 1); GVOL=$(line_of "$DATA/settings" 2)
  MAXVOL=$(line_of "$DATA/settings" 3); INVITE=$(line_of "$DATA/settings" 4)
  [ "$OPEN" = 1 ] || OPEN=0
  [ "$GVOL" = 0 ] || GVOL=1
  case "$MAXVOL" in ''|*[!0-9]*) MAXVOL=60 ;; esac
}
guests_in_use() { load_settings; [ "$OPEN" = 1 ] || [ "$(count_users approved)" -gt 0 ]; }
keep_owner() { # only a session VBot has just accepted gets here
  if guests_in_use; then
    [ "$(line_of "$DATA/owner" 1)" = "$COOKIE" ] || $BB printf '%s\n' "$COOKIE" > "$DATA/owner"
  else
    $BB rm -f "$DATA/owner"
  fi
}
guest_token() { digest "$(secret)|$1|$2|$3"; } # name hash version

# who is asking: owner (own VBot session) or an approved guest
ROLE=
COOKIE=
identify() {
  if session_from_browser; then ROLE=owner; return 0; fi
  ticket=$($BB printf '%s' "$HTTP_COOKIE" | $BB tr ';' '\n' | $BB sed -n "s/^ *$GNAME=//p" | $BB head -n 1)
  who=${ticket%%.*}; token=${ticket#*.}
  good_name "$who" || return 1
  file="$DATA/users/$who"
  [ -f "$file" ] && [ "$(line_of "$file" 3)" = approved ] || return 1
  [ "$token" = "$(guest_token "$who" "$(line_of "$file" 2)" "$(line_of "$file" 4)")" ] || return 1
  ROLE=guest
  COOKIE=$(line_of "$DATA/owner" 1)
  return 0
}
# VBot refused the session in use
refused() { [ "$ROLE" = guest ] && fail "$OWNER_AWAY"; locked; }
need_session() { identify || locked; [ -n "$COOKIE" ] || fail "$OWNER_AWAY"; }

action=${QUERY_STRING#a=}

if [ "$action" = state ]; then
  need_session
  line=$(state_line)
  [ "$line" != UNAUTHORIZED ] || refused
  case "$line" in data:*) [ "$ROLE" = owner ] && keep_owner ;; esac
  # The status stream also carries logs and device details: copy out only these fields.
  fields=$($BB printf '%s\n' "$line" |
    $BB grep -oE '"(volume|music_position_ms|music_duration_ms)":[0-9]+|"(music_playing|music_paused|music_active|playlist_repeat)":(true|false)|"music_title":"(\\.|[^"\\])*"' |
    $BB tr '\n' ',')
  [ -n "$fields" ] || fail "Khong doc duoc trang thai loa"
  head_ok ''
  load_settings
  $BB printf '{"success":true,"role":"%s","guest_volume":%s,"max_volume":%s,%s}' "$ROLE" "$GVOL" "$MAXVOL" "${fields%,}"
  exit 0
fi

if [ "$action" = info ]; then
  load_settings
  head_ok ''
  $BB printf '{"success":true,"register":%s}' "$([ "$OPEN" = 1 ] && echo true || echo false)"
  exit 0
fi

[ "$REQUEST_METHOD" = POST ] || fail "Chi nhan POST"

gone() { $BB printf 'Set-Cookie: %s=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict\\r\\n' "$1"; }

if [ "$action" = logout ]; then
  head_ok "$(gone $NAME)$(gone $GNAME)"
  $BB printf '{"success":true}'
  exit 0
fi

length=${CONTENT_LENGTH:-0}
case "$length" in *[!0-9]*|'') fail "Du lieu khong hop le" ;; esac
[ "$length" -le 60000 ] || fail "Du lieu qua lon"
body=
[ "$length" -gt 0 ] && body=$($BB head -c "$length")

# the whole body must match: a single line made of the allowed characters
valid() {
  case "$body" in *[!A-Za-z0-9%._*+=\&-]*) return 1 ;; esac
  $BB printf '%s' "$body" | $BB grep -qE "^$1\$"
}
count() { $BB printf '%s' "$body" | $BB grep -oE "$1" | $BB wc -l; }
VALUE='[A-Za-z0-9%._*+-]+'

field() { $BB printf '%s' "$body" | $BB tr '&' '\n' | $BB sed -n "s/^$1=//p" | $BB head -n 1; }
only_fields() { case "$body" in *[!A-Za-z0-9%._*+=\&-]*) return 1 ;; esac; return 0; }
password_ok() { case "$1" in ''|*[!A-Za-z0-9%._*+-]*) return 1 ;; esac; [ ${#1} -ge "$2" ] && [ ${#1} -le 300 ]; }
uptime_s() { $BB cut -d. -f1 /proc/uptime; }

if [ "$action" = login ]; then
  { [ "$length" -le 800 ] && only_fields; } || fail "Mat khau khong hop le"
  who=$(field name)
  pass=$(field password)
  password_ok "$pass" 1 || fail "Mat khau khong hop le"

  if [ -n "$who" ]; then # guest
    good_name "$who" && [ -f "$DATA/users/$who" ] || { $BB sleep 3; fail "Sai ten hoac mat khau"; }
    file="$DATA/users/$who"
    tries=$(line_of "$DATA/fail_$who" 1); until=$(line_of "$DATA/fail_$who" 2)
    case "$tries" in ''|*[!0-9]*) tries=0 ;; esac
    case "$until" in ''|*[!0-9]*) until=0 ;; esac
    now=$(uptime_s)
    # five wrong tries lock this guest for five minutes (uptime restarts at zero after a reboot)
    if [ "$until" -gt "$now" ] && [ $((until-now)) -le 300 ]; then fail "Sai qua nhieu lan, thu lai sau 5 phut"; fi
    if [ "$(password_hash "$(line_of "$file" 1)" "$who" "$pass")" != "$(line_of "$file" 2)" ]; then
      tries=$((tries+1)); until=0
      [ $tries -ge 5 ] && { until=$((now+300)); tries=0; }
      $BB printf '%s\n%s\n' $tries $until > "$DATA/fail_$who"
      $BB sleep 3; fail "Sai ten hoac mat khau"
    fi
    $BB rm -f "$DATA/fail_$who"
    case "$(line_of "$file" 3)" in
      pending) fail "Tai khoan dang cho chu nha duyet" ;;
      approved) ;;
      *) fail "Tai khoan da bi khoa" ;;
    esac
    ticket="$who.$(guest_token "$who" "$(line_of "$file" 2)" "$(line_of "$file" 4)")"
    head_ok "Set-Cookie: $GNAME=$ticket; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict\r\n$(gone $NAME)"
    $BB printf '{"success":true,"role":"guest"}'
    exit 0
  fi

  # owner: VBot checks the password; keep whatever session cookie it hands out
  COOKIE=$(post_vbot /webui_login "password=$pass" | $BB tr -d '\r' | $BB sed -n -e '/^$/q' -e 's/^[Ss]et-[Cc]ookie: *\([^;]*\).*/\1/p' | $BB tr '\n' ';')
  COOKIE=${COOKIE%;}
  # a session counts only if VBot then accepts it
  line=
  [ -n "$COOKIE" ] && line=$(state_line)
  case "$line" in
    data:*) ;;
    *) $BB sleep 3; fail "Sai mat khau" ;;  # slows down guessing
  esac
  keep_owner
  packed=$($BB printf '%s' "$COOKIE" | $BB base64 | $BB tr -d '\n')
  head_ok "Set-Cookie: $NAME=$packed; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict\r\n$(gone $GNAME)"
  $BB printf '{"success":true,"role":"owner"}'
  exit 0
fi

if [ "$action" = register ]; then
  load_settings
  [ "$OPEN" = 1 ] || fail "Chu nha chua mo dang ky"
  { [ "$length" -le 800 ] && only_fields; } || fail "Du lieu khong hop le"
  who=$(field name); pass=$(field password); code=$(field invite)
  good_name "$who" || fail "Ten gom 3-20 ky tu a-z, 0-9 hoac _"
  password_ok "$pass" 8 || fail "Mat khau can it nhat 8 ky tu"
  $BB sleep 2
  status=pending
  if [ -n "$code" ]; then
    # a correct invite code approves the account at once
    { [ -n "$INVITE" ] && [ "$code" = "$INVITE" ]; } || fail "Ma moi khong dung"
    status=approved
  fi
  [ ! -f "$DATA/users/$who" ] || fail "Ten nay da co nguoi dung"
  [ "$(count_users '')" -lt 30 ] || fail "Da du so tai khoan"
  [ "$status" = approved ] || [ "$(count_users pending)" -lt 10 ] || fail "Dang co qua nhieu yeu cau cho duyet"
  salt=$(random_hex)
  save_user "$who" "$salt" "$(password_hash "$salt" "$who" "$pass")" $status 1
  head_ok ''
  $BB printf '{"success":true,"status":"%s"}' $status
  exit 0
fi

# ---- owner only: manage guests. The session is checked with VBot on every call.
case "$action" in
  admin_*|chat|wake|stopmic)
    identify || locked
    [ "$ROLE" = owner ] || fail "Chi chu nha dung duoc chuc nang nay"
    line=$(state_line)
    case "$line" in data:*) ;; *) locked ;; esac
    ;;
esac

# Xiaozhi conversation, taken from the VBot log. Only what was heard, what was answered and the mood
# leave the speaker: each match ends right after that value, before session ids. All other lines stay here.
if [ "$action" = chat ]; then
  raw=$($BB printf 'GET /api_all_data HTTP/1.0\r\nHost: 127.0.0.1\r\nCookie: %s\r\n\r\n' "$COOKIE" | $BB nc 127.0.0.1 8081)
  unauthorized "$($BB printf '%s\n' "$raw" | $BB head -n 1)" && locked
  V='(\\\\(\\.|[^\\])|\\[^\\"]|[^\\"])*'
  START='[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9:]{8}\] INFO\\?/VBotWebSocket: [^{]{0,80}\{\\"type\\":\\"'
  HEARD='stt\\",\\"text\\":\\"'"$V"'\\"'
  SAID='tts\\",\\"state\\":\\"sentence_start\\",\\"text\\":\\"'"$V"'\\"'
  MOOD='llm\\",\\"text\\":\\"'"$V"'\\",\\"emotion\\":\\"[a-z_]+\\"'
  lines=$($BB printf '%s\n' "$raw" | $BB grep -oE "$START($HEARD|$SAID|$MOOD)" | $BB tail -n 60 | $BB sed 's/.*/"&"/' | $BB tr '\n' ',')
  # how many socket lines there were, to tell "nobody talked" from "the log looks different"
  seen=$($BB printf '%s\n' "$raw" | $BB grep -oE 'VBotWebSocket' | $BB wc -l | $BB tr -cd '0-9')
  head_ok ''
  $BB printf '{"success":true,"seen":%s,"lines":[%s]}' "${seen:-0}" "${lines%,}"
  exit 0
fi

case "$action" in
  admin_list) ;;
  admin_user)
    only_fields || fail "Du lieu khong hop le"
    who=$(field name); op=$(field op)
    good_name "$who" && [ -f "$DATA/users/$who" ] || fail "Khong co tai khoan nay"
    file="$DATA/users/$who"
    salt=$(line_of "$file" 1); hash=$(line_of "$file" 2); ver=$(line_of "$file" 4)
    # every change of status raises the version, which signs the guest out everywhere
    case "$op" in
      approve) save_user "$who" "$salt" "$hash" approved $((ver+1)) ;;
      block)   save_user "$who" "$salt" "$hash" blocked $((ver+1)) ;;
      delete)  $BB rm -f "$file" "$DATA/fail_$who" ;;
      *) fail "Thao tac khong hop le" ;;
    esac ;;
  admin_add)
    { [ "$length" -le 800 ] && only_fields; } || fail "Du lieu khong hop le"
    who=$(field name); pass=$(field password)
    good_name "$who" || fail "Ten gom 3-20 ky tu a-z, 0-9 hoac _"
    password_ok "$pass" 8 || fail "Mat khau can it nhat 8 ky tu"
    ver=0
    if [ -f "$DATA/users/$who" ]; then ver=$(line_of "$DATA/users/$who" 4)
    else [ "$(count_users '')" -lt 30 ] || fail "Da du so tai khoan"; fi
    salt=$(random_hex)
    save_user "$who" "$salt" "$(password_hash "$salt" "$who" "$pass")" approved $((ver+1))
    $BB rm -f "$DATA/fail_$who" ;;
  admin_settings)
    only_fields || fail "Du lieu khong hop le"
    o=$(field register); g=$(field guestvol); m=$(field maxvol); c=$(field invite)
    case "$o$g" in 00|01|10|11) ;; *) fail "Gia tri khong hop le" ;; esac
    case "$m" in 100|[1-9]|[1-9][0-9]) ;; *) fail "Am luong toi da tu 1 den 100" ;; esac
    case "$c" in *[!A-Za-z0-9]*) fail "Ma moi chi gom chu va so" ;; esac
    [ -z "$c" ] || { [ ${#c} -ge 8 ] && [ ${#c} -le 32 ]; } || fail "Ma moi dai 8-32 ky tu"
    $BB printf '%s\n%s\n%s\n%s\n' "$o" "$g" "$m" "$c" > "$DATA/settings" ;;
  admin_forget)
    # guests stop working until the owner signs in again with guest access on
    for u in $(user_names); do
      file="$DATA/users/$u"
      [ "$(line_of "$file" 3)" = approved ] && save_user "$u" "$(line_of "$file" 1)" "$(line_of "$file" 2)" blocked $(($(line_of "$file" 4)+1))
    done
    $BB printf '0\n1\n60\n\n' > "$DATA/settings"
    $BB rm -f "$DATA/owner" ;;
  admin_*) fail "Lenh khong duoc phep" ;;
esac

case "$action" in
  admin_*)
    [ "$action" = admin_forget ] || keep_owner
    load_settings
    users=
    for u in $(user_names); do users="$users{\"name\":\"$u\",\"status\":\"$(line_of "$DATA/users/$u" 3)\"},"; done
    head_ok ''
    $BB printf '{"success":true,"register":%s,"guestvol":%s,"maxvol":%s,"invite":"%s","stored":%s,"users":[%s]}' \
      "$OPEN" "$GVOL" "$MAXVOL" "$INVITE" "$([ -s "$DATA/owner" ] && echo true || echo false)" "${users%,}"
    exit 0 ;;
esac

# the speaker's sound mode, used to pick the wave on the page; only these values are copied out
if [ "$action" = eq ]; then
  need_session
  # /eq_state may answer without a session: a browser cookie must be one VBot accepts
  if [ "$ROLE" = owner ]; then case "$(state_line)" in data:*) ;; *) locked ;; esac; fi
  raw=$($BB printf 'GET /eq_state HTTP/1.0\r\nHost: 127.0.0.1\r\nCookie: %s\r\n\r\n' "$COOKIE" | $BB nc 127.0.0.1 8081)
  unauthorized "$($BB printf '%s\n' "$raw" | $BB head -n 1)" && refused
  flat=$($BB printf '%s' "$raw" | $BB tr '\r\n' '  ')
  preset=$($BB printf '%s' "$flat" | $BB grep -oE '"current_id": *"[A-Za-z0-9_-]{1,64}"' | $BB head -n 1 | $BB sed 's/.*: *//; s/"//g')
  active=$($BB printf '%s' "$flat" | $BB grep -oE '"active": *(true|false)' | $BB head -n 1 | $BB sed 's/.*: *//')
  title=
  [ -n "$preset" ] && title=$($BB printf '%s' "$flat" | $BB grep -oE "\"id\": *\"$preset\", *\"name\": *\"(\\.|[^\"\\])*\"" | $BB head -n 1 | $BB sed 's/.*"name": *//')
  [ -n "$title" ] || title='""'
  head_ok ''
  $BB printf '{"success":true,"active":%s,"preset":"%s","name":%s}' "${active:-null}" "$preset" "$title"
  exit 0
fi

reply=short
case "$action" in
  search)    valid "query=$VALUE" || fail "Tu khoa khong hop le"; path=/youtube_search; reply=full ;;
  zing)      valid "query=$VALUE" || fail "Tu khoa khong hop le"; path=/zing_search; reply=full ;;
  play)
    valid "mode=items&items_json=$VALUE" || fail "Danh sach khong hop le"
    # every link in the queue must be a YouTube video
    case "$body" in *%5Cu*|*%5CU*) fail "Danh sach khong hop le" ;; esac
    all=$(count '%22url%22'); good=$(count '%22url%22%3A%22https%3A%2F%2Fwww\.youtube\.com%2Fwatch')
    [ "$all" -gt 0 ] && [ "$all" -eq "$good" ] || fail "Chi phat duoc video YouTube"
    path=/youtube_playlist_play ;;
  play_zing) valid 'audioSource=zingmp3%3A%2F%2F[A-Za-z0-9]+' || fail "Lien ket khong hop le"; path=/play_audio ;;
  volume)    valid 'volume=(100|[1-9]?[0-9])' || fail "Am luong khong hop le"; path=/volume_set ;;
  repeat)    valid 'enabled=(0|1)' || fail "Gia tri khong hop le"; path=/playlist_repeat_set ;;
  seek)      valid 'position_ms=[0-9]{1,10}' || fail "Vi tri khong hop le"; path=/music_seek ;;
  wake)      body=; path=/start ;;
  stopmic)   body=; path=/stop ;;
  next)      body=; path=/youtube_playlist_next ;;
  prev)      body=; path=/youtube_playlist_previous ;;
  pause)     body=; path=/pause_audio ;;
  resume)    body=; path=/continue_audio ;;
  stop)      body=; path=/stop_audio ;;
  *)         fail "Lenh khong duoc phep" ;;
esac

need_session
# VBot accepts some commands without any session, so an owner cookie is checked before every command
if [ "$ROLE" = owner ]; then
  case "$(state_line)" in data:*) ;; *) locked ;; esac
fi
if [ "$ROLE" = guest ] && [ "$action" = volume ]; then
  load_settings
  [ "$GVOL" = 1 ] || fail "Khach khong duoc chinh am luong"
  [ "${body#volume=}" -le "$MAXVOL" ] || body="volume=$MAXVOL"
fi
raw=$(post_vbot "$path" "$body")
unauthorized "$($BB printf '%s\n' "$raw" | $BB head -n 1)" && refused
answer=$($BB printf '%s\n' "$raw" | $BB sed '1,/^.\{0,1\}$/d')
# anything that is not JSON (an error or login page) must not reach the browser as a result
case "$answer" in
  '{'*) ;;
  *)
    # say what kind of reply came back (status code, size, kind), never its content
    code=$($BB printf '%s\n' "$raw" | $BB sed -n '1s/^HTTP\/[0-9.]* \([0-9][0-9][0-9]\).*/\1/p')
    case "$answer" in
      '') kind=rong ;;
      '<'*) kind=trang-web ;;
      [0-9a-fA-F]*) kind=chia-khuc ;;
      *) kind=khac ;;
    esac
    fail "Loa tra ve du lieu khong dung (lenh $action, HTTP ${code:-khong-co}, ${#answer} byte, $kind)" ;;
esac
head_ok ''
if [ "$reply" = full ]; then
  $BB printf '%s' "$answer"
else
  # control replies may describe the device: report success or failure only
  case "$answer" in
    *'"success":true'*) $BB printf '{"success":true}' ;;
    *)
      # say which command failed and the short reason VBot gave (letters, digits and spaces only)
      why=$($BB printf '%s' "$answer" | $BB grep -oE '"message": *"[^"]{1,120}"' | $BB head -n 1 | $BB sed 's/^"message": *"//; s/"$//' | $BB tr -cd 'A-Za-z0-9 .,:_-' | $BB cut -c1-80)
      $BB printf '{"success":false,"message":"Loa khong thuc hien duoc lenh %s%s"}' "$action" "${why:+: $why}" ;;
  esac
fi
