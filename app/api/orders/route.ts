import { prisma } from '@/lib/db';
import { orderSchema } from '@/lib/validation';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: 'invalid_json' }, { status: 400 }); }
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'validation', details: parsed.error.flatten() }, { status: 422 });
  const o = parsed.data;
  try {
    const order = await prisma.$transaction(async (tx) => {
      const ids = [...new Set(o.items.map((i) => i.productId))];
      const products = await tx.product.findMany({ where: { id: { in: ids }, active: true } });
      const byId = new Map(products.map((p) => [p.id, p]));
      let total = 0;
      const lines = [] as { productId: string; name: string; priceSyp: number; qty: number }[];
      for (const it of o.items) {
        const p = byId.get(it.productId);
        if (!p) throw new Error('product_not_found');
        const upd = await tx.product.updateMany({ where: { id: p.id, stock: { gte: it.qty } }, data: { stock: { decrement: it.qty } } });
        if (upd.count !== 1) throw new Error('out_of_stock');
        total += p.priceSyp * it.qty;
        lines.push({ productId: p.id, name: p.name, priceSyp: p.priceSyp, qty: it.qty });
      }
      return tx.order.create({
        data: {
          customerName: o.customerName, phone: o.phone, city: o.city, address: o.address,
          paymentMethod: o.paymentMethod, shamCashRef: o.shamCashRef ?? null, totalSyp: total,
          items: { create: lines },
        },
      });
    });
    return Response.json({ id: order.id, totalSyp: order.totalSyp }, { status: 201 });
  } catch (e) {
    const m = e instanceof Error ? e.message : '';
    if (m === 'product_not_found') return Response.json({ error: 'product_not_found' }, { status: 404 });
    if (m === 'out_of_stock') return Response.json({ error: 'out_of_stock' }, { status: 409 });
    return Response.json({ error: 'server_error' }, { status: 500 });
  }
}
