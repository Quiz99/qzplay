#!/bin/sh
# Quét repo tìm bí mật và dữ liệu riêng còn sót trước khi chia sẻ hoặc commit.
#
# Dùng:  sh scripts/kiem-tra-bi-mat.sh
#        (mã thoát 0 = không thấy gì cần xem; 1 = có mục cần xem)
#
# Hai nhóm mẫu:
#   1. Mẫu CHUNG (trong script này): khoá API, khoá riêng tư, token bot, IP LAN, email.
#   2. Mẫu RIÊNG của bạn: tên miền, IP, tên máy, id thiết bị... KHÔNG đưa vào repo.
#      Đặt trong file .secret-patterns ở thư mục gốc (đã có trong .gitignore),
#      hoặc trỏ tới một file khác bằng biến môi trường:
#        QZPLAY_SECRET_PATTERNS=/duong/dan/ngoai/repo sh scripts/kiem-tra-bi-mat.sh
#      Cú pháp và ví dụ: .secret-patterns.example (mỗi dòng một biểu thức grep -E).
#
# Giá trị ví dụ dùng trong docs (example.com, 192.168.1.50, 192.168.1.60, myuser,
# r1_xxxxxxxxxxxx, CHANGE_ME_*) được bỏ qua để không báo nhầm.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" || exit 1
PF="${QZPLAY_SECRET_PATTERNS:-$ROOT/.secret-patterns}"

# --- mẫu chung ---------------------------------------------------------------
PAT_KEYS='sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|[0-9]{8,10}:[A-Za-z0-9_-]{30,}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}'
PAT_NET='192\.168\.[0-9]+\.[0-9]+|10\.[0-9]+\.[0-9]+\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]+\.[0-9]+'
PAT_MAIL='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}'
# Giá trị ví dụ được phép trong docs và mã mẫu
ALLOW='example\.(com|net|org)|192\.168\.1\.(50|60)|r1_x{12}|r1_0{12}|myuser|CHANGE_ME|YOUR_[A-Z_]+|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\$\{'

bad=0
hits=0

scan() {  # $1 = nhãn, $2 = biểu thức grep -E, $3 = "chung" (có áp dụng danh sách ví dụ) hoặc "riêng"
  out=$(grep -rnIE \
      --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=bin --exclude-dir=obj \
      --exclude=kiem-tra-bi-mat.sh --exclude=.secret-patterns \
      -e "$2" . 2>/dev/null)
  # Mẫu chung: bỏ các giá trị ví dụ. Mẫu riêng: KHÔNG bỏ gì, quét nguyên văn.
  if [ "${3:-chung}" = "chung" ]; then out=$(echo "$out" | grep -vE "$ALLOW"); fi
  out=$(echo "$out" | sed '/^$/d')
  if [ -n "$out" ]; then
    echo "[$1] có mục cần xem:"
    echo "$out" | cut -c1-200
    n=$(echo "$out" | wc -l | tr -d ' ')
    hits=$((hits + n)); bad=1
  fi
}

scan "khoá/token" "$PAT_KEYS" chung
scan "IP nội bộ"  "$PAT_NET" chung
scan "email"      "$PAT_MAIL" chung

# --- mẫu riêng (file cục bộ, không commit) -----------------------------------
if [ -f "$PF" ]; then
  n_own=0
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in ''|\#*) continue ;; esac
    n_own=$((n_own + 1))
    scan "mẫu riêng #$n_own" "$line" riêng
  done < "$PF"
  echo "Đã dùng $n_own mẫu riêng từ: $PF"
else
  echo "Chưa có file mẫu riêng ($PF). Bỏ qua nhóm mẫu riêng; xem .secret-patterns.example."
fi

# --- file khoá / bí mật không được có trong cây mã ---------------------------
keyfiles=$(find . -path ./.git -prune -o \( -name '*.jks' -o -name '*.keystore' -o -name '*.p12' \
  -o -name '*.pem' -o -name '*.key' -o -name 'pass.txt' -o -name '.env' -o -name 'passwd' \
  -o -name '*.secret' -o -name 'cloudflared*.json' -o -name 'credentials*.json' \) -print)
if [ -n "$keyfiles" ]; then
  echo "[file khoá/bí mật] CÓ FILE KHOÁ HOẶC BÍ MẬT TRONG CÂY MÃ:"
  echo "$keyfiles"
  hits=$((hits + 1)); bad=1
fi

if [ $bad -eq 0 ]; then
  echo "OK: không thấy bí mật/dữ liệu riêng theo các mẫu đã quét."
else
  echo "CHƯA ĐẠT: $hits mục cần xem. Sửa rồi chạy lại trước khi commit hoặc chia sẻ."
fi
exit $bad
