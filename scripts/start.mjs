// Applies the SQL migrations (idempotent) through the Prisma client, then starts Next.js.
import { readdirSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

import { PrismaPg } from '@prisma/adapter-pg';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const dir = new URL('../prisma/migrations/', import.meta.url);
const ignorable = ['42P07', '42710', '42P16', '42701'];
for (const m of readdirSync(dir).filter((n) => /^\d+_/.test(n)).sort()) {
  const sql = readFileSync(new URL(`${m}/migration.sql`, dir), 'utf8');
  const stmts = sql.split(/;\s*\n/).map((s) => s.replace(/^\s*--.*$/gm, '').trim()).filter(Boolean);
  for (const s of stmts) {
    try { await prisma.$executeRawUnsafe(s); }
    catch (e) {
      const code = e?.meta?.code || e?.code || e?.cause?.originalCode || e?.meta?.driverAdapterError?.cause?.originalCode;
      if (!ignorable.includes(code) && !/already exists/i.test(String(e?.message))) { console.error('migration failed:', m, String(e?.message).slice(0, 300)); process.exit(1); }
    }
  }
  console.log('migration applied:', m);
}
await prisma.$disconnect();
const port = process.env.PORT || '8000';
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], { stdio: 'inherit' });
child.on('exit', (c) => process.exit(c ?? 1));
