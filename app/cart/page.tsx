'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatSyp, setQty, totalOf, type CartLine } from '@/lib/cart';
import { readCart, writeCart } from '@/components/cartStore';

export default function CartPage() {
  const [cart, setCart] = useState<CartLine[]>([]);
  useEffect(() => setCart(readCart()), []);
  const update = (id: string, q: number) => { const c = setQty(cart, id, q); setCart(c); writeCart(c); };
  if (cart.length === 0) return <p className="card">السلة فارغة. <Link href="/" className="text-rose-600">تصفح المنتجات</Link></p>;
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold">السلة</h1>
      {cart.map((l) => (
        <div key={l.productId} className="card flex items-center justify-between gap-3">
          <div><div className="font-semibold">{l.name}</div><div className="text-sm text-gray-500">{formatSyp(l.priceSyp)}</div></div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost" aria-label="أنقص" onClick={() => update(l.productId, l.qty - 1)}>−</button>
            <span data-testid="qty">{l.qty}</span>
            <button className="btn-ghost" aria-label="زد" onClick={() => update(l.productId, l.qty + 1)}>+</button>
          </div>
        </div>
      ))}
      <div className="card flex items-center justify-between"><b>المجموع</b><b className="text-rose-600">{formatSyp(totalOf(cart))}</b></div>
      <Link href="/checkout" className="btn text-center">إتمام الطلب</Link>
    </div>
  );
}
