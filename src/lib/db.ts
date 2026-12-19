import { neon } from "@neondatabase/serverless";

/**
 * Neon serverless connection. Requires DATABASE_URL in env.
 *
 * Get it from your Neon project dashboard → Connection string → pooled.
 * pgvector must be enabled on the database (run `CREATE EXTENSION IF NOT EXISTS vector;` once).
 *
 * The client is created lazily so importing this module during a build (when
 * no database env is present) does not throw.
 */
let client: ReturnType<typeof neon> | null = null;

function getSql() {
  if (!client) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is not set");
    }
    client = neon(process.env.DATABASE_URL);
  }
  return client;
}

/**
 * Run a query and return raw rows. Thin wrapper so the rest of the app
 * doesn't import neon directly.
 */
export async function query<T = unknown>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const sql = getSql();
  const rows = await sql(text, params);
  return rows as T[];
}
