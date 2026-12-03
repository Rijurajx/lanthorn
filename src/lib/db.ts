import "server-only";

/**
 * Prisma over the pooled connection (DATABASE_URL) through the pg driver adapter.
 * One client per server process; reused across hot reloads in development.
 * On Vercel, DATABASE_URL must be the Supabase transaction pooler (port 6543): each serverless
 * instance keeps a small pool, released when idle.
 */

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { lanthornPrisma?: PrismaClient };

function create() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaPg({ connectionString, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000, ssl: { rejectUnauthorized: false } });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.lanthornPrisma ?? create();
if (process.env.NODE_ENV !== "production") globalForPrisma.lanthornPrisma = db;
