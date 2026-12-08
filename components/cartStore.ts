import type { CartLine } from '@/lib/cart';
const KEY = 'cl_cart_v1';
export function readCart(): CartLine[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
export function writeCart(c: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new Event('cart-changed'));
}
