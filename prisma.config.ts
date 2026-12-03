// Prisma CLI config. The CLI (migrations) uses the direct connection; the app uses the pooled one
// through the pg driver adapter (src/lib/db.ts). Secrets live in .env.local, never in the repo.
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL },
});
