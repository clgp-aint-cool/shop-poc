import { setTimeout as sleep } from 'node:timers/promises';

export class PaymentTimeoutError extends Error {
  constructor(timeoutMs) {
    super(`dịch vụ thanh toán không trả lời trong ${timeoutMs}ms`);
    this.name = 'PaymentTimeoutError';
  }
}

// Dịch vụ thanh toán giả: trả lời sau latencyMs, quá timeoutMs thì báo lỗi.
export async function getPaymentStatus(orderIds, { timeoutMs, latencyMs }) {
  if (latencyMs > timeoutMs) {
    await sleep(timeoutMs);
    throw new PaymentTimeoutError(timeoutMs);
  }
  await sleep(latencyMs);
  return Object.fromEntries(orderIds.map((id) => [id, 'paid']));
}
