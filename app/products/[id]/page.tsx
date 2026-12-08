import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { formatSyp } from '@/lib/cart';
import AddToCart from '@/components/AddToCart';
export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: { id: string } }) {
  const p = await prisma.product.findFirst({ where: { id: params.id, active: true } });
  if (!p) notFound();
  return (
    <div className="card flex flex-col gap-3">
      {p.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.imageUrl} alt={p.name} className="max-h-80 rounded-lg object-cover" />}
      <h1 className="text-2xl font-bold">{p.name}</h1>
      <div className="text-sm text-gray-500">{p.category} · المتوفر: {p.stock}</div>
      <p className="whitespace-pre-line">{p.description}</p>
      <div className="text-xl font-bold text-rose-600">{formatSyp(p.priceSyp)}</div>
      <div><AddToCart id={p.id} name={p.name} priceSyp={p.priceSyp} stock={p.stock} /></div>
    </div>
  );
}
