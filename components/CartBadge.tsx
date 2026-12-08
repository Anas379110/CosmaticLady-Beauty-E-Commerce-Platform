'use client';
import { useEffect, useState } from 'react';
import { readCart } from './cartStore';
export default function CartBadge() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN(readCart().reduce((s, l) => s + l.qty, 0));
    f();
    window.addEventListener('cart-changed', f);
    return () => window.removeEventListener('cart-changed', f);
  }, []);
  return n > 0 ? <span className="rounded-full bg-rose-600 px-2 text-xs text-white">{n}</span> : null;
}
