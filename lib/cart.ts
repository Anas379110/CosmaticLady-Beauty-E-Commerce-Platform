export type CartLine = { productId: string; name: string; priceSyp: number; qty: number };

export function addLine(cart: CartLine[], line: CartLine, maxQty = 50): CartLine[] {
  const found = cart.find((l) => l.productId === line.productId);
  if (!found) return [...cart, { ...line, qty: Math.min(line.qty, maxQty) }];
  return cart.map((l) => (l.productId === line.productId ? { ...l, qty: Math.min(l.qty + line.qty, maxQty) } : l));
}
export function setQty(cart: CartLine[], productId: string, qty: number): CartLine[] {
  if (qty <= 0) return cart.filter((l) => l.productId !== productId);
  return cart.map((l) => (l.productId === productId ? { ...l, qty: Math.min(qty, 50) } : l));
}
export function totalOf(cart: { priceSyp: number; qty: number }[]): number {
  return cart.reduce((s, l) => s + l.priceSyp * l.qty, 0);
}
export const formatSyp = (n: number) => new Intl.NumberFormat('ar-SY').format(n) + ' ل.س';
