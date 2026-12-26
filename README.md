# shop-poc

Ứng dụng đơn hàng nhỏ để demo Agentic DevOps trên Kubernetes. Dữ liệu hoàn toàn là giả.

| Thư mục | Nội dung |
|---|---|
| `app/` | API Node.js, không dùng thư viện ngoài, kèm test và Dockerfile |
| `deploy/` | Manifest Kubernetes. Argo CD đọc thư mục này |
| `poc/` | Script dựng cluster, mở màn hình demo, gây lỗi, gửi sự cố |
| `.github/workflows/` | `ci`, `agent-review`, `agent-build`, `agent-incident`, `demo-break` |

## Chạy thử trên máy

```bash
npm --prefix app test
```

```bash
npm --prefix app start
```

Mở http://localhost:8080. Thử lỗi: dừng lại rồi chạy với timeout 5ms, trang sẽ chuyển sang đỏ.

```bash
PAYMENT_TIMEOUT_MS=5 npm --prefix app start
```

## Đưa lên GitHub

Repo này là **public**: ai cũng đọc được code, issue, PR và log của workflow. Không đưa tên khách hàng, IP, kubeconfig, khóa hay log thật vào bất kỳ chỗ nào.

Trước commit đầu tiên, dùng email ẩn danh của GitHub cho riêng repo này:

```bash
git config user.email "$(gh api user -q '"\(.id)+\(.login)@users.noreply.github.com"')"
```

1. Chạy `poc/init.sh ten-tai-khoan`, rồi commit và đẩy lên nhánh `main` của repo `shop-poc`.
2. Thêm secret `CLAUDE_CODE_OAUTH_TOKEN` (tạo bằng `claude setup-token`, cần gói Claude trả phí), secret `AGENT_APP_KEY` và biến `AGENT_APP_ID`.
3. Để `AGENT_ENABLED` là `false` cho tới khi pipeline chạy trọn.
4. Tạo nhãn `agent-ready`, chỉ bật squash merge, rồi áp ruleset sau lần đẩy đầu tiên:

```bash
gh label create agent-ready
```

```bash
gh repo edit --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false
```

```bash
gh api 'repos/{owner}/{repo}/rulesets' --input poc/ruleset.json
```

5. PR do GitHub App mở thì chủ repo tự duyệt được. PR do chính bạn mở cần một collaborator có quyền ghi duyệt.
6. Vào Settings > Actions > General, yêu cầu duyệt trước khi chạy workflow từ fork của mọi người ngoài.
7. Sau lần build đầu tiên, vào trang package `shop-poc` và đổi sang public để cluster kéo được image. Package đã public thì không đổi lại private được.

## Đưa lên cluster

Cluster chỉ có địa chỉ nội bộ, nên phải nối qua bastion trước. Khi `kubectl get nodes` đã chạy được:

```bash
KUBE_CONTEXT=ten-context poc/setup.sh
```

Pod `shop` báo lỗi kéo image cho tới khi PR "Phát hành" đầu tiên được merge. Đó là bình thường.

## Gây lỗi khi demo

Lệnh này cho App mở PR hạ timeout xuống 5ms. Merge PR đó thì `/api/orders` báo lỗi 500.

```bash
gh workflow run demo-break.yml
```

Sau đó chạy `KUBE_CONTEXT=ten-context poc/incident.sh` để agent tìm nguyên nhân và đề xuất quay lại bản cũ.
