#!/bin/sh
# Tạo/đổi mật khẩu MQTT cho tài khoản trong mosquitto/config/passwd.
# Dùng:  sh scripts/tao-mat-khau-mqtt.sh r1hub "mật-khẩu-dài"
# Chạy ở thư mục gốc QZPLAY (cạnh docker-compose.yml). Không in mật khẩu ra màn hình.
set -eu
[ $# -eq 2 ] || { echo "Dùng: sh $0 <tài-khoản> <mật-khẩu>"; exit 1; }
DIR="$(cd "$(dirname "$0")/.." && pwd)/mosquitto/config"
touch "$DIR/passwd"
docker run --rm -v "$DIR:/mosquitto/config" eclipse-mosquitto:2 \
  mosquitto_passwd -b /mosquitto/config/passwd "$1" "$2"
chmod 600 "$DIR/passwd" 2>/dev/null || true
echo "Đã đặt mật khẩu cho tài khoản $1. Khởi động lại: docker compose restart mosquitto"
