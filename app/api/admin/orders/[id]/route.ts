import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/auth';
import { statusSchema } from '@/lib/validation';
export const dynamic = 'force-dynamic';
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = statusSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'validation' }, { status: 422 });
  try {
    const cur = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
    if (!cur) return Response.json({ error: 'not_found' }, { status: 404 });
    // Cancelling a live order puts its stock back, once.
    if (parsed.data.status === 'CANCELLED' && cur.status !== 'CANCELLED') {
      await prisma.$transaction([
        ...cur.items.map((i) => prisma.product.update({ where: { id: i.productId }, data: { stock: { increment: i.qty } } })),
        prisma.order.update({ where: { id: cur.id }, data: { status: 'CANCELLED' } }),
      ]);
    } else if (cur.status === 'CANCELLED' && parsed.data.status !== 'CANCELLED') {
      return Response.json({ error: 'cancelled_is_final' }, { status: 409 });
    } else {
      await prisma.order.update({ where: { id: cur.id }, data: { status: parsed.data.status } });
    }
    return Response.json({ ok: true });
  } catch { return Response.json({ error: 'server_error' }, { status: 500 }); }
}
