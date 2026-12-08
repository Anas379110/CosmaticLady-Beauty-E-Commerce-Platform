import { adminCookieName, passwordMatches, signToken } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  let pw = '';
  try { pw = String((await req.json()).password ?? ''); } catch { /* empty */ }
  if (!passwordMatches(pw)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const exp = Date.now() + 8 * 3600 * 1000;
  const res = Response.json({ ok: true });
  res.headers.append('Set-Cookie', `${adminCookieName}=${encodeURIComponent(signToken(exp))}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800`);
  return res;
}
export async function DELETE() {
  const res = Response.json({ ok: true });
  res.headers.append('Set-Cookie', `${adminCookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`);
  return res;
}
