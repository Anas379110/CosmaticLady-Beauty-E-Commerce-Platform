import { createHmac, timingSafeEqual } from 'crypto';

const COOKIE = 'cl_admin';
function secret(): string {
  const s = process.env.ADMIN_PASSWORD;
  if (!s) throw new Error('ADMIN_PASSWORD not set');
  return s;
}
export const adminCookieName = COOKIE;

export function signToken(expiresAt: number): string {
  const payload = String(expiresAt);
  const mac = createHmac('sha256', secret()).update(payload).digest('hex');
  return `${payload}.${mac}`;
}
export function verifyToken(token: string | undefined | null, now = Date.now()): boolean {
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const [payload, mac] = token.split('.');
  if (!payload || !mac) return false;
  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < now) return false;
  const expected = createHmac('sha256', secret()).update(payload).digest('hex');
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function passwordMatches(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const a = createHmac('sha256', 'cmp').update(input).digest();
  const b = createHmac('sha256', 'cmp').update(pw).digest();
  return timingSafeEqual(a, b);
}
export function isAdminRequest(req: Request): boolean {
  const cookie = req.headers.get('cookie') || '';
  const m = cookie.match(new RegExp(`${COOKIE}=([^;]+)`));
  return verifyToken(m ? decodeURIComponent(m[1]) : null);
}
