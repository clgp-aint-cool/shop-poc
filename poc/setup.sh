#!/usr/bin/env bash
# Cài Argo CD, Prometheus, Grafana và ứng dụng shop lên cluster. Chạy lại được nhiều lần.
# Cách dùng: KUBE_CONTEXT=ten-context poc/setup.sh
set -euo pipefail
cd "$(dirname "$0")"
: "${KUBE_CONTEXT:?Đặt KUBE_CONTEXT. Xem danh sách bằng: kubectl config get-contexts}"
if grep -q __OWNER__ argocd-app.yaml; then echo "Chạy poc/init.sh trước" >&2; exit 1; fi

echo "Sẽ cài vào cluster:"
kubectl --context "$KUBE_CONTEXT" get nodes
read -r -p "Đúng cluster chưa? Gõ 'co' để tiếp tục: " answer
[ "$answer" = co ] || exit 1

helm repo add argo https://argoproj.github.io/argo-helm --force-update
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts --force-update

helm upgrade --install argocd argo/argo-cd --version 10.20.14 \
  --kube-context "$KUBE_CONTEXT" -n argocd --create-namespace --wait --timeout 10m

# Tắt phần giám sát control plane: dịch vụ managed thường không mở các cổng này
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack --version 96.10.0 \
  --kube-context "$KUBE_CONTEXT" -n monitoring --create-namespace --wait --timeout 10m \
  --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
  --set prometheus.prometheusSpec.ruleSelectorNilUsesHelmValues=false \
  --set kubeEtcd.enabled=false --set kubeScheduler.enabled=false \
  --set kubeControllerManager.enabled=false --set kubeProxy.enabled=false

kubectl --context "$KUBE_CONTEXT" apply -f argocd-app.yaml
echo "Xong. Theo dõi: kubectl --context $KUBE_CONTEXT get application shop -n argocd -w"
