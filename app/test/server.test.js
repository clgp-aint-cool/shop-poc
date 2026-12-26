import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { loadConfig } from '../src/config.js';
import { createServer } from '../src/server.js';

async function start(t, env = {}) {
  const logs = [];
  const server = createServer(loadConfig({ PAYMENT_LATENCY_MS: '5', APP_VERSION: 'test', ...env }), (e) => logs.push(e));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  return { url: `http://127.0.0.1:${server.address().port}`, logs };
}

test('/api/orders trả về đơn hàng đã thanh toán', async (t) => {
  const { url } = await start(t);
  const res = await fetch(`${url}/api/orders`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.version, 'test');
  assert.equal(body.orders.length, 3);
  assert.ok(body.orders.every((o) => o.payment === 'paid'));
});

test('thanh toán quá thời gian thì trả lỗi 500 và ghi log', async (t) => {
  const { url, logs } = await start(t, { PAYMENT_LATENCY_MS: '50', PAYMENT_TIMEOUT_MS: '1' });
  const res = await fetch(`${url}/api/orders`);
  assert.equal(res.status, 500);
  assert.equal(logs[0].error, 'PaymentTimeoutError');
  assert.equal((await fetch(`${url}/readyz`)).status, 200);
});

test('/metrics đếm request theo trạng thái', async (t) => {
  const { url } = await start(t);
  await fetch(`${url}/api/orders`);
  await fetch(`${url}/khong-co/123`);
  const text = await (await fetch(`${url}/metrics`)).text();
  assert.match(text, /http_requests_total\{method="GET",path="\/api\/orders",status="200"\} 1/);
  assert.match(text, /http_requests_total\{method="GET",path="other",status="404"\} 1/);
});

test('cấu hình sai thì báo lỗi ngay', () => {
  assert.throws(() => loadConfig({ PAYMENT_TIMEOUT_MS: 'abc' }), /PAYMENT_TIMEOUT_MS/);
  assert.throws(() => loadConfig({ PORT: '0' }), /PORT/);
});
