import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' }, take: 200 });
  return Response.json({ orders });
}
