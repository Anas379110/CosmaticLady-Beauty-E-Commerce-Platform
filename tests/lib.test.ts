import { describe, it, expect, beforeAll } from 'vitest';
import { addLine, setQty, totalOf } from '../lib/cart';
import { orderSchema, productSchema } from '../lib/validation';
import { signToken, verifyToken, passwordMatches } from '../lib/auth';
import { orderStatusLabel } from '../lib/labels';

beforeAll(() => { process.env.ADMIN_PASSWORD = 'unit-test-password'; });

describe('cart', () => {
  it('adds and merges lines, caps quantity', () => {
    let c = addLine([], { productId: 'a', name: 'A', priceSyp: 1000, qty: 2 });
    c = addLine(c, { productId: 'a', name: 'A', priceSyp: 1000, qty: 3 });
    expect(c).toHaveLength(1);
    expect(c[0].qty).toBe(5);
    c = addLine(c, { productId: 'a', name: 'A', priceSyp: 1000, qty: 100 });
    expect(c[0].qty).toBe(50);
  });
  it('setQty removes at zero and totals', () => {
    let c = addLine([], { productId: 'a', name: 'A', priceSyp: 1500, qty: 2 });
    c = addLine(c, { productId: 'b', name: 'B', priceSyp: 500, qty: 1 });
    expect(totalOf(c)).toBe(3500);
    c = setQty(c, 'a', 0);
    expect(c.map((l) => l.productId)).toEqual(['b']);
  });
});

describe('validation', () => {
  const base = { customerName: 'سلمى', phone: '0933123456', city: 'دمشق', address: 'شارع الحمرا', items: [{ productId: 'x', qty: 1 }] };
  it('accepts cash on delivery', () => {
    expect(orderSchema.safeParse({ ...base, paymentMethod: 'COD' }).success).toBe(true);
  });
  it('requires a reference for Sham Cash', () => {
    expect(orderSchema.safeParse({ ...base, paymentMethod: 'SHAM_CASH' }).success).toBe(false);
    expect(orderSchema.safeParse({ ...base, paymentMethod: 'SHAM_CASH', shamCashRef: 'TX12345' }).success).toBe(true);
  });
  it('rejects bad phone and empty cart', () => {
    expect(orderSchema.safeParse({ ...base, phone: 'abc', paymentMethod: 'COD' }).success).toBe(false);
    expect(orderSchema.safeParse({ ...base, items: [], paymentMethod: 'COD' }).success).toBe(false);
  });
  it('rejects non-positive price', () => {
    expect(productSchema.safeParse({ name: 'كريم', priceSyp: 0, stock: 1 }).success).toBe(false);
  });
});

describe('admin token', () => {
  it('verifies fresh tokens and rejects expired or tampered ones', () => {
    const now = Date.now();
    expect(verifyToken(signToken(now + 60000), now)).toBe(true);
    expect(verifyToken(signToken(now - 1), now)).toBe(false);
    expect(verifyToken(signToken(now + 60000) + 'x', now)).toBe(false);
    expect(verifyToken(null)).toBe(false);
  });
  it('compares the password', () => {
    expect(passwordMatches('unit-test-password')).toBe(true);
    expect(passwordMatches('nope')).toBe(false);
  });
});

describe('order status labels', () => {
  it('renders every known status in Arabic and keeps unknown values as-is', () => {
    expect(orderStatusLabel('NEW')).toBe('جديد');
    expect(orderStatusLabel('CONFIRMED')).toBe('مؤكد');
    expect(orderStatusLabel('SHIPPED')).toBe('تم الشحن');
    expect(orderStatusLabel('DELIVERED')).toBe('تم التسليم');
    expect(orderStatusLabel('CANCELLED')).toBe('ملغى');
    expect(orderStatusLabel('SOMETHING_ELSE')).toBe('SOMETHING_ELSE');
  });
});
