import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listOrders, sumTotal } from '../src/orders.js';

test('thành tiền bằng số lượng nhân đơn giá', () => {
  const order = listOrders().find((o) => o.id === 'DH-002');
  assert.equal(order.total, 360000);
});

test('tổng cộng của mọi đơn hàng', () => {
  assert.equal(sumTotal(listOrders()), 3710000);
  assert.equal(sumTotal([]), 0);
});
