'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export default function Login() {
  const r = useRouter();
  const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  async function go(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (res.ok) r.push('/admin'); else setErr('كلمة المرور غير صحيحة');
  }
  return (
    <form onSubmit={go} className="card mx-auto flex max-w-sm flex-col gap-3">
      <h1 className="text-xl font-bold">دخول الإدارة</h1>
      <input className="input" type="password" required placeholder="كلمة المرور" value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <div role="alert" className="text-red-600">{err}</div>}
      <button className="btn">دخول</button>
    </form>
  );
}
