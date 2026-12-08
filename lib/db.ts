import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const g = globalThis as unknown as { prisma?: PrismaClient };
function make() {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
}
export const prisma = g.prisma ?? make();
if (process.env.NODE_ENV !== 'production') g.prisma = prisma;
