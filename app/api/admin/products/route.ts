import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/auth';
import { productSchema } from '@/lib/validation';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  return Response.json({ products: await prisma.product.findMany({ orderBy: { createdAt: 'desc' } }) });
}
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'validation', details: parsed.error.flatten() }, { status: 422 });
  const p = await prisma.product.create({ data: { ...parsed.data, imageUrl: parsed.data.imageUrl ?? null } });
  return Response.json({ product: p }, { status: 201 });
}
