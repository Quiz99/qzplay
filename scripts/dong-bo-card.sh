#!/bin/sh
# Chép thẻ giao diện card/r1-youtube-card.js sang hub/www/card.js (hai file phải giống nhau).
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cp "$ROOT/card/r1-youtube-card.js" "$ROOT/hub/www/card.js"
echo "Đã đồng bộ card -> hub/www/card.js"
