import { z } from 'zod';

export const PAYMENT_METHODS = ['COD', 'SHAM_CASH'] as const;
export const ORDER_STATUSES = ['NEW', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).default(''),
  priceSyp: z.number().int().positive().max(1_000_000_000),
  stock: z.number().int().min(0).max(100000),
  category: z.string().trim().min(1).max(60).default('عام'),
  imageUrl: z.string().url().max(500).nullable().optional(),
  active: z.boolean().default(true),
});

export const orderSchema = z
  .object({
    customerName: z.string().trim().min(2).max(100),
    phone: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/, 'invalid phone'),
    city: z.string().trim().min(2).max(60),
    address: z.string().trim().min(4).max(300),
    paymentMethod: z.enum(PAYMENT_METHODS),
    shamCashRef: z.string().trim().max(60).optional(),
    items: z.array(z.object({ productId: z.string().min(1), qty: z.number().int().min(1).max(50) })).min(1).max(50),
  })
  .refine((o) => o.paymentMethod !== 'SHAM_CASH' || (o.shamCashRef && o.shamCashRef.length >= 4), {
    message: 'Sham Cash reference required',
    path: ['shamCashRef'],
  });

export const statusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
export type OrderInput = z.infer<typeof orderSchema>;
