import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const category = new URL(req.url).searchParams.get('category');
  const products = await prisma.product.findMany({
    where: { active: true, ...(category ? { category } : {}) },
    orderBy: { createdAt: 'desc' },
  });
  return Response.json({ products });
}
