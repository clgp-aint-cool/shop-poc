// Trang nhìn nhanh để demo: tự gọi /api/orders mỗi giây.
export const page = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shop POC</title>
<style>
body{margin:0;font:18px/1.5 system-ui,sans-serif;color:#111;background:#fff}
main{max-width:760px;margin:auto;padding:32px 20px}
h1{margin:0 0 4px;font-size:34px}
#state{margin:20px 0;padding:18px 20px;border-radius:10px;font-size:24px;font-weight:700;background:#e8e8e8}
#state.ok{background:#b8f5d0}#state.bad{background:#c62828;color:#fff}
#log{display:flex;gap:4px;height:28px;margin-bottom:24px}#log i{flex:1;max-width:14px;border-radius:3px;background:#0a6b3d}#log i.bad{background:#c62828}
table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:8px 0;border-bottom:1px solid #ddd}td:last-child,th:last-child{text-align:right}
</style></head><body><main>
<h1>Shop POC</h1><div>Phiên bản <b id="ver">đang tải</b></div>
<div id="state" role="status">Đang kiểm tra</div><div id="log" aria-hidden="true"></div>
<table><thead><tr><th>Mã đơn</th><th>Sản phẩm</th><th>Thành tiền</th></tr></thead><tbody id="rows"></tbody></table>
</main><script>
const $=id=>document.getElementById(id);
async function tick(){
  let ok=false,msg='Không kết nối được';
  try{
    const r=await fetch('/api/orders',{cache:'no-store'}),d=await r.json();
    ok=r.ok;$('ver').textContent=d.version;
    msg=ok?'Đơn hàng hoạt động bình thường':'Lỗi '+r.status+': '+d.error;
    if(ok)$('rows').replaceChildren(...d.orders.map(o=>{const tr=document.createElement('tr');
      for(const v of [o.id,o.item,o.total.toLocaleString('vi-VN')+' đ']){const td=document.createElement('td');td.textContent=v;tr.append(td)}return tr}));
  }catch{}
  $('state').textContent=msg;$('state').className=ok?'ok':'bad';
  const i=document.createElement('i');if(!ok)i.className='bad';$('log').append(i);
  while($('log').children.length>40)$('log').firstChild.remove();
  setTimeout(tick,1000);
}
tick();
</script></body></html>`;
