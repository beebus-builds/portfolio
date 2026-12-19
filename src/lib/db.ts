import { neon } from "@neondatabase/serverless";

/**
 * Neon serverless connection. Requires DATABASE_URL in env.
 *
 * Get it from your Neon project dashboard → Connection string → pooled.
 * pgvector must be enabled on the database (run `CREATE EXTENSION IF NOT EXISTS vector;` once).
 */
export const sql = neon(process.env.DATABASE_URL!);

/**
 * Run a query and return raw rows. Thin wrapper so the rest of the app
 * doesn't import neon directly.
 */
export async function query<T = unknown>(text: string, params?: unknown[]) {
  return sql<T>`${sql.raw(text)}`(...(params ?? []));
}
