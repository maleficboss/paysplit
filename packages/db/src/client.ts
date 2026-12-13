import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import postgres from "postgres";
import * as schema from "./schema";

/** Any Drizzle Postgres database or transaction using this schema (postgres.js in the app, PGlite in tests). */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * Connects to Supabase Postgres through the transaction pooler (port 6543).
 * The pooler cannot hold prepared statements, so `prepare: false`.
 * Server-only: the connection string is a secret and bypasses row-level security.
 */
export function createDb(connectionString: string, options: { max?: number } = {}) {
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  const client = postgres(connectionString, { prepare: false, max: options.max ?? 5 });
  return drizzle({ client, schema });
}

export { schema };
