<!-- Tạo issue với nội dung này, đọc lại, rồi gắn nhãn agent-ready -->
# Thêm mã giảm giá cho API đơn hàng

**Mục tiêu:** gọi `/api/orders?code=GIAM10` thì tổng tiền giảm 10%.

**Ngoài phạm vi:** giao diện, lưu mã vào database, nhiều mã cùng lúc.

**Tiêu chí nghiệm thu**
- Không có `code`: kết quả giữ nguyên như hiện tại.
- `code=GIAM10`: có thêm `discount` và `finalTotal`, làm tròn đến đồng.
- Mã khác: trả về 400 kèm thông báo lỗi.
- Có test cho cả ba trường hợp.

**Phần bị ảnh hưởng:** `app/src/orders.js`, `app/src/server.js`, `app/test/`

**Rủi ro:** thấp. **Rollback:** revert PR.
