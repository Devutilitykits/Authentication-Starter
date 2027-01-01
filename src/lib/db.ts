import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@/lib/schema";

// Next.js evaluates route modules during `next build` to collect page data.
// Do not require a live database URL during that build-time evaluation; the
// real URL is required when the application handles database-backed requests.
const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";
const connectionString = process.env.DATABASE_URL ?? (isProductionBuild
  ? "postgres://build:build@127.0.0.1:5432/build_placeholder"
  : undefined);

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not configured. Copy .env.example to .env.local and set your PostgreSQL connection string."
  );
}
const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };
const sql = globalForDb.sql ?? postgres(connectionString, { max: 10, prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
export const db = drizzle(sql, { schema });
