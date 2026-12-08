'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatSyp, totalOf, type CartLine } from '@/lib/cart';
import { readCart, writeCart } from '@/components/cartStore';

export default function Checkout() {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [f, setF] = useState({ customerName: '', phone: '', city: '', address: '', paymentMethod: 'COD', shamCashRef: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setCart(readCart()), []);
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...f, shamCashRef: f.paymentMethod === 'SHAM_CASH' ? f.shamCashRef : undefined, items: cart.map((l) => ({ productId: l.productId, qty: l.qty })) }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.status === 201) { writeCart([]); router.push(`/order/${j.id}`); return; }
    setErr(j.error === 'out_of_stock' ? 'إحدى القطع نفدت من المخزون.' : j.error === 'validation' ? 'تحقق من البيانات المدخلة.' : 'تعذر إرسال الطلب.');
  }
  if (cart.length === 0) return <p className="card">السلة فارغة.</p>;
  return (
    <form onSubmit={submit} className="card flex max-w-xl flex-col gap-3">
      <h1 className="text-2xl font-bold">بيانات التوصيل</h1>
      <input className="input" required placeholder="الاسم" value={f.customerName} onChange={(e) => set('customerName', e.target.value)} />
      <input className="input" required placeholder="رقم الهاتف" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
      <input className="input" required placeholder="المدينة" value={f.city} onChange={(e) => set('city', e.target.value)} />
      <textarea className="input" required placeholder="العنوان" value={f.address} onChange={(e) => set('address', e.target.value)} />
      <label className="flex items-center gap-2"><input type="radio" checked={f.paymentMethod === 'COD'} onChange={() => set('paymentMethod', 'COD')} /> الدفع عند الاستلام</label>
      <label className="flex items-center gap-2"><input type="radio" checked={f.paymentMethod === 'SHAM_CASH'} onChange={() => set('paymentMethod', 'SHAM_CASH')} /> شام كاش (تحويل يدوي)</label>
      {f.paymentMethod === 'SHAM_CASH' && (
        <input className="input" required placeholder="رقم عملية التحويل" value={f.shamCashRef} onChange={(e) => set('shamCashRef', e.target.value)} />
      )}
      <div className="font-bold">المجموع: {formatSyp(totalOf(cart))}</div>
      {err && <div role="alert" className="text-red-600">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'جارٍ الإرسال…' : 'تأكيد الطلب'}</button>
    </form>
  );
}
