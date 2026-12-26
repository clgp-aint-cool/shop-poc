#!/usr/bin/env bash
# Điền tên tài khoản hoặc tổ chức GitHub vào các file mẫu. Chạy một lần.
# Cách dùng: poc/init.sh ten-to-chuc
set -euo pipefail
owner=${1:?Cách dùng: poc/init.sh ten-to-chuc}
[[ $owner =~ ^[A-Za-z0-9-]+$ ]] || { echo "Tên GitHub không hợp lệ: $owner" >&2; exit 1; }
cd "$(dirname "$0")/.."
# Tên image phải viết thường
OWNER=$(printf '%s' "$owner" | tr '[:upper:]' '[:lower:]') perl -pi -e 's/__OWNER__/$ENV{OWNER}/g' \
  deploy/kustomization.yaml poc/argocd-app.yaml
echo "Đã điền '$owner'. Xem lại bằng: git diff"
