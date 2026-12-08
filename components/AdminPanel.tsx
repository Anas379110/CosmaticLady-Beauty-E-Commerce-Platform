'use client';
import { useCallback, useEffect, useState } from 'react';
import { ORDER_STATUSES } from '@/lib/validation';
import { formatSyp } from '@/lib/cart';

type P = { id: string; name: string; priceSyp: number; stock: number; category: string; active: boolean };
type O = { id: string; customerName: string; phone: string; city: string; paymentMethod: string; shamCashRef: string | null; status: string; totalSyp: number; items: { id: string; name: string; qty: number }[] };

export default function AdminPanel() {
  const [products, setProducts] = useState<P[]>([]);
  const [orders, setOrders] = useState<O[]>([]);
  const [f, setF] = useState({ name: '', description: '', priceSyp: '', stock: '', category: '' });
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const [a, b] = await Promise.all([fetch('/api/admin/products'), fetch('/api/admin/orders')]);
    if (a.status === 401) { location.href = '/admin/login'; return; }
    setProducts((await a.json()).products); setOrders((await b.json()).orders);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setMsg('');
    const res = await fetch('/api/admin/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: f.name, description: f.description, priceSyp: Number(f.priceSyp), stock: Number(f.stock), category: f.category || 'عام' }) });
    if (res.status === 201) { setF({ name: '', description: '', priceSyp: '', stock: '', category: '' }); load(); } else setMsg('تحقق من بيانات المنتج');
  }
  async function del(id: string) { if (confirm('حذف المنتج؟ (المنتجات المرتبطة بطلبات تُعطَّل بدل الحذف)')) { await fetch(`/api/admin/products/${id}`, { method: 'DELETE' }); load(); } }
  async function status(id: string, s: string) { await fetch(`/api/admin/orders/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: s }) }); load(); }
  async function logout() { await fetch('/api/admin/login', { method: 'DELETE' }); location.href = '/admin/login'; }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">لوحة الإدارة</h1><button className="btn-ghost" onClick={logout}>خروج</button></div>
      <form onSubmit={add} className="card grid gap-2 sm:grid-cols-2">
        <input className="input" required placeholder="اسم المنتج" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="input" placeholder="التصنيف" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} />
        <input className="input" required type="number" min={1} placeholder="السعر (ل.س)" value={f.priceSyp} onChange={(e) => setF({ ...f, priceSyp: e.target.value })} />
        <input className="input" required type="number" min={0} placeholder="الكمية" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} />
        <textarea className="input sm:col-span-2" placeholder="الوصف" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        {msg && <div role="alert" className="text-red-600">{msg}</div>}
        <button className="btn sm:col-span-2">إضافة منتج</button>
      </form>
      <section>
        <h2 className="mb-2 text-xl font-bold">المنتجات ({products.length})</h2>
        <div className="flex flex-col gap-2">
          {products.map((p) => (
            <div key={p.id} className="card flex items-center justify-between">
              <span>{p.name} · {formatSyp(p.priceSyp)} · مخزون {p.stock}{p.active ? '' : ' · معطّل'}</span>
              <button className="btn-ghost text-sm" onClick={() => del(p.id)}>حذف</button>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 text-xl font-bold">الطلبات ({orders.length})</h2>
        <div className="flex flex-col gap-2">
          {orders.map((o) => (
            <div key={o.id} className="card flex flex-col gap-1">
              <div className="font-semibold">{o.customerName} · {o.phone} · {o.city}</div>
              <div className="text-sm">{o.items.map((i) => `${i.name}×${i.qty}`).join('، ')} · {formatSyp(o.totalSyp)}</div>
              <div className="text-sm">{o.paymentMethod === 'COD' ? 'عند الاستلام' : `شام كاش: ${o.shamCashRef ?? ''}`}</div>
              <select className="input w-auto" value={o.status} onChange={(e) => status(o.id, e.target.value)}>
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
