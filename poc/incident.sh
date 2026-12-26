#!/usr/bin/env bash
# Repo public nên ai cũng đọc được dữ liệu gửi đi: chỉ lấy cảnh báo, bỏ tên node và che IP.
# Gom trạng thái cluster rồi gửi cho agent chẩn đoán.
set -euo pipefail
: "${KUBE_CONTEXT:?Đặt KUBE_CONTEXT}"
k() { kubectl --context "$KUBE_CONTEXT" -n shop "$@"; }
evidence=$(
  echo "== Pod"; k get pods
  echo; echo "== Event gần nhất"; k get events --field-selector type=Warning --sort-by=.lastTimestamp | tail -n 20
  echo; echo "== Log gần nhất"; k logs -l app.kubernetes.io/name=shop --tail=40 --prefix
)
evidence=$(sed -E 's/([0-9]{1,3}\.){3}[0-9]{1,3}/[ip]/g' <<<"$evidence")
# Input của workflow có giới hạn kích thước
gh workflow run agent-incident.yml -f evidence="${evidence:0:30000}"
echo "Đã gửi. Theo dõi: gh run list --workflow agent-incident.yml"
