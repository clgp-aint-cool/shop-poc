// Dữ liệu giả, chỉ dùng cho demo.
const ORDERS = [
  { id: 'DH-001', item: 'Bàn phím', quantity: 1, unitPrice: 450000 },
  { id: 'DH-002', item: 'Chuột không dây', quantity: 2, unitPrice: 180000 },
  { id: 'DH-003', item: 'Màn hình 24 inch', quantity: 1, unitPrice: 2900000 },
];

export function listOrders() {
  return ORDERS.map((o) => ({ ...o, total: o.quantity * o.unitPrice }));
}

export function sumTotal(orders) {
  return orders.reduce((sum, o) => sum + o.total, 0);
}
