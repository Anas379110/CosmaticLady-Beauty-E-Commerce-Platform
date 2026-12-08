import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatSyp } from '@/lib/cart';
import AddToCart from '@/components/AddToCart';
export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }: { searchParams: { category?: string } }) {
  const [products, cats] = await Promise.all([
    prisma.product.findMany({ where: { active: true, ...(searchParams.category ? { category: searchParams.category } : {}) }, orderBy: { createdAt: 'desc' } }),
    prisma.product.findMany({ where: { active: true }, select: { category: true }, distinct: ['category'] }),
  ]);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">منتجات التجميل</h1>
      {cats.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Link href="/" className="btn-ghost text-sm">الكل</Link>
          {cats.map((c) => <Link key={c.category} href={`/?category=${encodeURIComponent(c.category)}`} className="btn-ghost text-sm">{c.category}</Link>)}
        </div>
      )}
      {products.length === 0 ? (
        <p className="card text-gray-600">لا توجد منتجات بعد. تُضاف المنتجات من لوحة الإدارة.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="card flex flex-col gap-2">
              {p.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.imageUrl} alt={p.name} className="h-40 w-full rounded-lg object-cover" />}
              <Link href={`/products/${p.id}`} className="font-semibold hover:text-rose-600">{p.name}</Link>
              <div className="text-sm text-gray-500">{p.category}</div>
              <div className="font-bold text-rose-600">{formatSyp(p.priceSyp)}</div>
              <AddToCart id={p.id} name={p.name} priceSyp={p.priceSyp} stock={p.stock} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
