import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/auth';
import { productSchema } from '@/lib/validation';
export const dynamic = 'force-dynamic';
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'validation', details: parsed.error.flatten() }, { status: 422 });
  try {
    const p = await prisma.product.update({ where: { id: params.id }, data: { ...parsed.data, imageUrl: parsed.data.imageUrl ?? null } });
    return Response.json({ product: p });
  } catch { return Response.json({ error: 'not_found' }, { status: 404 }); }
}
// Products referenced by orders are deactivated instead of removed, so order history stays intact.
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const used = await prisma.orderItem.count({ where: { productId: params.id } });
    if (used > 0) {
      await prisma.product.update({ where: { id: params.id }, data: { active: false } });
      return Response.json({ ok: true, deactivated: true });
    }
    await prisma.product.delete({ where: { id: params.id } });
    return Response.json({ ok: true, deleted: true });
  } catch { return Response.json({ error: 'not_found' }, { status: 404 }); }
}
