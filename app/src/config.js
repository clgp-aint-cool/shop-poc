// Đọc cấu hình từ biến môi trường. Giá trị sai thì dừng ngay khi khởi động.
function positiveInt(env, name, fallback) {
  const raw = env[name] ?? String(fallback);
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} phải là số nguyên dương, nhận được "${raw}"`);
  }
  return value;
}

export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env, 'PORT', 8080),
    paymentTimeoutMs: positiveInt(env, 'PAYMENT_TIMEOUT_MS', 2000),
    paymentLatencyMs: positiveInt(env, 'PAYMENT_LATENCY_MS', 50),
    version: env.APP_VERSION || 'dev',
  };
}
