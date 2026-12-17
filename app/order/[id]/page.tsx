import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { formatSyp } from '@/lib/cart';
import { orderStatusLabel } from '@/lib/labels';
export const dynamic = 'force-dynamic';

export default async function OrderPage({ params }: { params: { id: string } }) {
  const o = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
  if (!o) notFound();
  return (
    <div className="card flex flex-col gap-2">
      <h1 className="text-2xl font-bold">تم استلام طلبك</h1>
      <div>رقم الطلب: <code>{o.id}</code></div>
      <div>الحالة: {orderStatusLabel(o.status)}</div>
      <div>طريقة الدفع: {o.paymentMethod === 'COD' ? 'عند الاستلام' : 'شام كاش (بانتظار تأكيد المتجر)'}</div>
      <ul className="list-disc pr-5">{o.items.map((i) => <li key={i.id}>{i.name} × {i.qty}</li>)}</ul>
      <b>المجموع: {formatSyp(o.totalSyp)}</b>
    </div>
  );
}
