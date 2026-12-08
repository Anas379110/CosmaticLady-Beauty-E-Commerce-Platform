import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken, adminCookieName } from '@/lib/auth';
import AdminPanel from '@/components/AdminPanel';
export const dynamic = 'force-dynamic';
export default function Admin() {
  const t = cookies().get(adminCookieName)?.value;
  if (!verifyToken(t ? decodeURIComponent(t) : null)) redirect('/admin/login');
  return <AdminPanel />;
}
