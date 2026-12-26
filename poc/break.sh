#!/usr/bin/env bash
# Tạo PR gây lỗi: hạ timeout thanh toán xuống 5ms. Đồng nghiệp chạy, bạn duyệt.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Còn thay đổi chưa commit" >&2; exit 1; }
git switch main && git pull --ff-only
branch="toi-uu-timeout-$(date +%H%M%S)"
git switch -c "$branch"
perl -pi -e 's/^PAYMENT_TIMEOUT_MS=.*/PAYMENT_TIMEOUT_MS=5/' deploy/config.env
git commit -am "Giảm timeout thanh toán để phản hồi nhanh hơn"
git push -u origin "$branch"
gh pr create --base main --head "$branch" --title "Giảm timeout thanh toán để phản hồi nhanh hơn" \
  --body "Giảm PAYMENT_TIMEOUT_MS để người dùng không phải chờ lâu."
git switch main
