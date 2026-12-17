// End-to-end check against a running instance. Usage: BASE_URL=http://localhost:3000 ADMIN_PASSWORD=... node tests/e2e.mjs
const base = process.env.BASE_URL || 'http://localhost:3000';
const pw = process.env.ADMIN_PASSWORD;
let cookie = '';
let failed = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name} ${cond ? '' : extra}`); if (!cond) failed++; };
async function j(path, opts = {}) {
  const res = await fetch(base + path, { ...opts, headers: { 'content-type': 'application/json', cookie, ...(opts.headers || {}) } });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body, res };
}
const health = await j('/api/health'); ok('health 200', health.status === 200 && health.body.db === 'ok', JSON.stringify(health.body));
ok('admin products blocked without login', (await j('/api/admin/products')).status === 401);
ok('wrong password rejected', (await j('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: 'wrong-password' }) })).status === 401);
const login = await j('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: pw }) });
ok('admin login', login.status === 200);
cookie = (login.res.headers.get('set-cookie') || '').split(';')[0];
const created = await j('/api/admin/products', { method: 'POST', body: JSON.stringify({ name: 'e2e-lipstick', description: 'x', priceSyp: 25000, stock: 3, category: 'شفاه' }) });
ok('create product', created.status === 201);
const pid = created.body.product?.id;
ok('invalid product rejected', (await j('/api/admin/products', { method: 'POST', body: JSON.stringify({ name: 'x', priceSyp: -1, stock: 1 }) })).status === 422);
const list = await j('/api/products'); ok('public list shows product', list.body.products?.some((p) => p.id === pid));
const addr = { customerName: 'Test Buyer', phone: '0933000000', city: 'Damascus', address: 'Test street 1' };
const tooMany = await j('/api/orders', { method: 'POST', body: JSON.stringify({ ...addr, paymentMethod: 'COD', items: [{ productId: pid, qty: 5 }] }) });
ok('order over stock rejected (409)', tooMany.status === 409);
const noRef = await j('/api/orders', { method: 'POST', body: JSON.stringify({ ...addr, paymentMethod: 'SHAM_CASH', items: [{ productId: pid, qty: 1 }] }) });
ok('Sham Cash without reference rejected (422)', noRef.status === 422);
const order = await j('/api/orders', { method: 'POST', body: JSON.stringify({ ...addr, paymentMethod: 'SHAM_CASH', shamCashRef: 'TX-123456', items: [{ productId: pid, qty: 2 }] }) });
ok('order created', order.status === 201 && order.body.totalSyp === 50000, JSON.stringify(order.body));
const opage = await (await fetch(base + '/order/' + order.body.id)).text(); ok('order page shows Arabic status', opage.includes('جديد'));
const after = await j('/api/admin/products'); ok('stock decremented to 1', after.body.products?.find((p) => p.id === pid)?.stock === 1);
const upd = await j(`/api/admin/orders/${order.body.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'CANCELLED' }) });
ok('cancel order', upd.status === 200);
const restored = await j('/api/admin/products'); ok('stock restored to 3', restored.body.products?.find((p) => p.id === pid)?.stock === 3);
const reopen = await j(`/api/admin/orders/${order.body.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'NEW' }) });
ok('cancelled order cannot be reopened (409)', reopen.status === 409);
const del = await j(`/api/admin/products/${pid}`, { method: 'DELETE' }); ok('product with orders is deactivated, not deleted', del.status === 200 && del.body.deactivated === true);
const pub = await j('/api/products'); ok('deactivated product hidden', !pub.body.products?.some((p) => p.id === pid));
for (const path of ['/', '/cart', '/checkout', '/admin/login']) { const r = await fetch(base + path); ok(`page ${path} 200`, r.status === 200); }
const home = await (await fetch(base + '/')).text(); ok('home is Arabic RTL', home.includes('dir="rtl"') && home.includes('lang="ar"'));
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
