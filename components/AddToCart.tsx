'use client';
import { useState } from 'react';
import { addLine } from '@/lib/cart';
import { readCart, writeCart } from './cartStore';
export default function AddToCart({ id, name, priceSyp, stock }: { id: string; name: string; priceSyp: number; stock: number }) {
  const [done, setDone] = useState(false);
  if (stock <= 0) return <span className="text-sm text-gray-500">نفدت الكمية</span>;
  return (
    <button className="btn" onClick={() => { writeCart(addLine(readCart(), { productId: id, name, priceSyp, qty: 1 }, Math.min(stock, 50))); setDone(true); setTimeout(() => setDone(false), 1200); }}>
      {done ? 'تمت الإضافة ✓' : 'أضف إلى السلة'}
    </button>
  );
}
