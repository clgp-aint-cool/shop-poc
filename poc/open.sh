#!/usr/bin/env bash
# Mở các màn hình demo trên máy này. Tự nối lại khi pod bị thay. Dừng bằng Ctrl+C.
set -euo pipefail
: "${KUBE_CONTEXT:?Đặt KUBE_CONTEXT}"
forward() {
  while true; do
    kubectl --context "$KUBE_CONTEXT" port-forward -n "$1" "svc/$2" "$3" >/dev/null 2>&1 || true
    sleep 1
  done
}
trap 'kill 0' EXIT
forward shop shop 8080:80 &
forward argocd argocd-server 8081:443 &
forward monitoring monitoring-grafana 3000:80 &
echo "Ứng dụng  http://localhost:8080"
echo "Argo CD   https://localhost:8081"
echo "Grafana   http://localhost:3000/d/shop-poc"
wait
