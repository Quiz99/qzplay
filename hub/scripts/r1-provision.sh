#!/bin/sh
# Ghi tài khoản loa mới (do R1 Hub tạo, chỉ chứa hash PBKDF2) vào mosquitto, rồi HUP. Chạy bởi r1-provision.path.
set -eu
P="${QZPLAY_DIR:?đặt QZPLAY_DIR = thư mục docker-compose của QZPLAY}/hub/data/provision"
M="${QZPLAY_DIR:?}/mosquitto/config"
changed=
for f in "$P"/*.line; do
  [ -e "$f" ] || continue
  line=$(head -c 400 "$f" | head -n 1)
  rm -f "$f"
  echo "$line" | grep -qE '^r1_[0-9a-f]{12}:\$7\$20000\$[A-Za-z0-9+/=]{20,200}\$[A-Za-z0-9+/=]{20,200}$' || { logger -t r1-provision "bỏ qua dòng sai dạng"; continue; }
  u=${line%%:*}
  for pf in "$M/passwd" "$M/passwd_internet"; do
    { grep -v "^$u:" "$pf" || true; echo "$line"; } > "$pf.tmp"
    chown 1883:1883 "$pf.tmp"; chmod 600 "$pf.tmp"; mv "$pf.tmp" "$pf"
  done
  changed=1
  logger -t r1-provision "tài khoản $u"
done
[ -z "$changed" ] || docker kill -s HUP mosquitto >/dev/null
