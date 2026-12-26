import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { loadConfig } from './config.js';
import { createMetrics } from './metrics.js';
import { listOrders, sumTotal } from './orders.js';
import { page } from './page.js';
import { getPaymentStatus } from './payment.js';

const KNOWN_PATHS = new Set(['/', '/healthz', '/readyz', '/metrics', '/api/orders']);

export function createServer(config, log = (entry) => console.log(JSON.stringify(entry))) {
  const metrics = createMetrics(config.version);

  async function route(path) {
    switch (path) {
      case '/':
        return { status: 200, type: 'text/html; charset=utf-8', body: page };
      case '/healthz':
      case '/readyz':
        return { status: 200, type: 'text/plain', body: 'ok' };
      case '/metrics':
        return { status: 200, type: 'text/plain; version=0.0.4', body: metrics.render() };
      case '/api/orders': {
        const orders = listOrders();
        const payment = await getPaymentStatus(orders.map((o) => o.id), {
          timeoutMs: config.paymentTimeoutMs,
          latencyMs: config.paymentLatencyMs,
        });
        return json(200, {
          version: config.version,
          total: sumTotal(orders),
          orders: orders.map((o) => ({ ...o, payment: payment[o.id] })),
        });
      }
      default:
        return json(404, { error: 'không tìm thấy' });
    }
  }

  function json(status, data) {
    return { status, type: 'application/json; charset=utf-8', body: JSON.stringify(data) };
  }

  return http.createServer(async (req, res) => {
    const started = process.hrtime.bigint();
    const path = req.url.split('?')[0];
    let result;
    if (req.method !== 'GET') {
      result = json(405, { error: 'chỉ hỗ trợ GET' });
    } else {
      try {
        result = await route(path);
      } catch (err) {
        log({ level: 'error', time: new Date().toISOString(), path, error: err.name, message: err.message });
        result = json(500, { version: config.version, error: 'không lấy được đơn hàng' });
      }
    }
    res.writeHead(result.status, { 'content-type': result.type });
    res.end(result.body);

    // Gộp đường dẫn lạ vào một nhãn để số chuỗi metric không tăng vô hạn
    const label = KNOWN_PATHS.has(path) ? path : 'other';
    const method = req.method === 'GET' ? 'GET' : 'other';
    const seconds = Number(process.hrtime.bigint() - started) / 1e9;
    metrics.observe({ method, path: label, status: result.status, seconds });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = loadConfig();
  const server = createServer(config);
  server.listen(config.port, () => {
    console.log(JSON.stringify({ level: 'info', message: 'đã khởi động', ...config }));
  });
  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
