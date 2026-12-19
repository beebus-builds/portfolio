import { OpenAI } from "openai";
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { query } from "./db";

/**
 * OpenAI client for embeddings. The chat model is handled by the AI SDK
 * (streaming + tool support), but embeddings are a simple one-off call so
 * the raw client is clearer here.
 */
let openaiClient: OpenAI | null = null;

function getOpenAIClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

/** Embedding model — small, cheap, good enough for portfolio-scale content. */
export const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

/**
 * Generate an embedding vector for a piece of text.
 */
export async function embedText(text: string): Promise<number[]> {
  const response = await getOpenAIClient().embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
    dimensions: EMBEDDING_DIMENSIONS,
  });
  const embedding = response.data[0];
  if (!embedding) throw new Error("No embedding returned");
  return embedding.embedding;
}

/**
 * Convert a JS array to a Postgres vector literal.
 */
function vectorLiteral(vec: number[]): string {
  return `[${vec.join(",")}]`;
}

/**
 * Ensure the documents table exists with pgvector. Call this once on deploy
 * (or run the SQL manually in Neon: `CREATE EXTENSION IF NOT EXISTS vector;`).
 */
export async function ensureSchema() {
  await query(`
    CREATE EXTENSION IF NOT EXISTS vector;

    CREATE TABLE IF NOT EXISTS portfolio_documents (
      id SERIAL PRIMARY KEY,
      source TEXT NOT NULL,              -- 'project' | 'faq' | 'skill' | 'experience' | 'about' | 'education' | 'writing'
      source_id TEXT NOT NULL,           -- slug or id within the source
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      metadata JSONB DEFAULT '{}',
      embedding vector(${EMBEDDING_DIMENSIONS}),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_portfolio_documents_embedding
      ON portfolio_documents USING hnsw (embedding vector_cosine_ops);

    CREATE INDEX IF NOT EXISTS idx_portfolio_documents_source
      ON portfolio_documents (source);

    CREATE TABLE IF NOT EXISTS portfolio_messages (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      reply_content TEXT,
      replied_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_portfolio_messages_created
      ON portfolio_messages (created_at DESC);
  `);
}

/**
 * Upsert a single document. Deletes any existing row with the same
 * (source, source_id) then inserts fresh — so re-running is idempotent.
 */
export async function upsertDocument({
  source,
  sourceId,
  title,
  content,
  metadata,
}: {
  source: string;
  sourceId: string;
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}) {
  const embedding = await embedText(content);
  await query(
    `
      DELETE FROM portfolio_documents
       WHERE source = $1 AND source_id = $2;

      INSERT INTO portfolio_documents
        (source, source_id, title, content, metadata, embedding)
      VALUES ($1, $2, $3, $4, $5, $6::vector)
    `,
    [
      source,
      sourceId,
      title,
      content,
      JSON.stringify(metadata ?? {}),
      vectorLiteral(embedding),
    ],
  );
}

/**
 * Search for documents similar to the query text. Returns the top matches
 * with their cosine distance (lower = more similar).
 */
export async function searchSimilar({
  queryText,
  limit = 6,
  threshold = 0.4,
}: {
  queryText: string;
  limit?: number;
  threshold?: number;
}): Promise<Array<{
  id: number;
  source: string;
  source_id: string;
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}>> {
  const embedding = await embedText(queryText);
  const rows = await query<{
    id: number;
    source: string;
    source_id: string;
    title: string;
    content: string;
    metadata: Record<string, unknown>;
    similarity: string;
  }>(
    `
      SELECT
        id, source, source_id, title, content, metadata,
        1 - (embedding <=> $1::vector) AS similarity
      FROM portfolio_documents
      WHERE 1 - (embedding <=> $1::vector) > $2
      ORDER BY embedding <=> $1::vector
      LIMIT $3
    `,
    [vectorLiteral(embedding), threshold, limit],
  );

  return rows.map((row) => ({
    id: row.id,
    source: row.source,
    source_id: row.source_id,
    title: row.title,
    content: row.content,
    metadata: row.metadata,
    similarity: Number(row.similarity),
  }));
}

/**
 * Build the system prompt from retrieved context. Keeps the answer grounded
 * in your actual portfolio data.
 */
export function buildSystemPrompt(context: string[]): string {
  return `You are Bibash Poudel's personal portfolio assistant. Answer questions about Bibash using ONLY the provided context below.

If the answer is not in the context, say you don't have that information and suggest the visitor email poudelbibash044@gmail.com or use the contact page.

Be concise, plain-spoken, and helpful — the way Bibash writes on his site. Never invent projects, skills, or dates.

Context:
${context.join("\n\n---\n\n")}

Rules:
- Answer as Bibash's assistant, speaking in the third person about Bibash.
- If someone wants to hire or work with Bibash, direct them to the contact page or email.
- Keep answers short and to the point.`;
}

/**
 * Generate a streaming chat response using retrieved context.
 */
export async function generateChatResponse({
  message,
  conversationHistory = [],
}: {
  message: string;
  conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>;
}) {
  const results = await searchSimilar({ queryText: message, limit: 6 });
  const context = results.map((r) => r.content);

  const systemPrompt = buildSystemPrompt(context);

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...conversationHistory.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ];

  return streamText({
    model: openai("gpt-4o-mini"),
    messages,
  });
}
