import { query } from "./db";

/**
 * The portfolio assistant runs on Google Gemini — free tier, no OpenAI bill.
 * Both the chat stream and the embeddings are plain REST calls against the
 * Gemini API: the AI SDK's Google provider stalled on the 3.x-generation
 * streams (awaiting `.text` raced fast-completing streams; iteration hung on
 * large prompts), and a small hand-rolled SSE parser is fully controllable.
 */

/** Chat model — fast and far more than a portfolio Q&A needs.
 *  (gemini-2.5-flash was retired for new keys; 3.5-flash is its successor.) */
export const CHAT_MODEL = "gemini-3.5-flash";

/** Embedding model — 1536 dims, matching the pgvector column. */
export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = 1536;

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Generate an embedding vector for a piece of text using Gemini.
 * Retries briefly on rate limits and transient server errors.
 */
export async function embedText(text: string): Promise<number[]> {
  const body = JSON.stringify({
    model: `models/${EMBEDDING_MODEL}`,
    content: { parts: [{ text }] },
    outputDimensionality: EMBEDDING_DIMENSIONS,
  });

  let lastError = "Gemini embedding failed";
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(`${GEMINI_API}/models/${EMBEDDING_MODEL}:embedContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
      },
      body,
    });

    if (response.ok) {
      const json = await response.json();
      const values = json?.embedding?.values;
      if (Array.isArray(values)) return values;
      lastError = "Gemini embedding response contained no vector";
    } else if (response.status === 429 || response.status >= 500) {
      lastError = `Gemini embedding HTTP ${response.status}`;
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
      continue;
    } else {
      const detail = (await response.text()).slice(0, 200);
      throw new Error(`Gemini embedding failed (${response.status}): ${detail}`);
    }
  }
  throw new Error(lastError);
}

/**
 * Convert a JS array to a Postgres vector literal.
 */
function vectorLiteral(vec: number[]): string {
  return `[${vec.join(",")}]`;
}

/**
 * Ensure the tables exist. Each statement runs on its own because the pooled
 * connection (PgBouncer in transaction mode) does not accept multi-statement
 * queries. Call once after deploy — the embed script does it for you.
 */
export async function ensureSchema() {
  const statements = [
    `CREATE EXTENSION IF NOT EXISTS vector`,
    `CREATE TABLE IF NOT EXISTS portfolio_documents (
       id SERIAL PRIMARY KEY,
       source TEXT NOT NULL,
       source_id TEXT NOT NULL,
       title TEXT NOT NULL,
       content TEXT NOT NULL,
       metadata JSONB DEFAULT '{}',
       embedding vector(${EMBEDDING_DIMENSIONS}),
       created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE INDEX IF NOT EXISTS idx_portfolio_documents_embedding
       ON portfolio_documents USING hnsw (embedding vector_cosine_ops)`,
    `CREATE INDEX IF NOT EXISTS idx_portfolio_documents_source
       ON portfolio_documents (source)`,
    `CREATE TABLE IF NOT EXISTS portfolio_messages (
       id SERIAL PRIMARY KEY,
       name TEXT NOT NULL,
       email TEXT NOT NULL,
       subject TEXT NOT NULL,
       content TEXT NOT NULL,
       is_read BOOLEAN DEFAULT FALSE,
       reply_content TEXT,
       replied_at TIMESTAMPTZ,
       created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE INDEX IF NOT EXISTS idx_portfolio_messages_created
       ON portfolio_messages (created_at DESC)`,
    `CREATE TABLE IF NOT EXISTS chat_rate_limits (
       ip TEXT PRIMARY KEY,
       window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       count INTEGER NOT NULL DEFAULT 1
     )`,
  ];
  for (const statement of statements) {
    await query(statement);
  }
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
  // Two statements, not one: the pooled connection (PgBouncer transaction
  // mode) rejects multi-command prepared statements.
  await query(
    `DELETE FROM portfolio_documents WHERE source = $1 AND source_id = $2`,
    [source, sourceId],
  );
  await query(
    `INSERT INTO portfolio_documents
       (source, source_id, title, content, metadata, embedding)
     VALUES ($1, $2, $3, $4, $5, $6::vector)`,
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
    similarity: number;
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
 * Generate a streaming chat answer using retrieved context.
 *
 * Returns a ReadableStream of plain-text chunks, parsed straight from
 * Gemini's SSE endpoint. Thinking is kept at "low" so answers arrive in
 * seconds — the default thinking level can take minutes on a full context.
 */
export async function generateChatResponse({
  message,
  conversationHistory = [],
}: {
  message: string;
  conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<ReadableStream<Uint8Array>> {
  const results = await searchSimilar({ queryText: message, limit: 6 });
  const context = results.map((r) => r.content);

  const systemPrompt = buildSystemPrompt(context);

  // Gemini uses "model" for assistant turns. Drop leading assistant turns so
  // the conversation starts with the user, as the API expects.
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> =
    conversationHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  while (contents.length > 0 && contents[0]!.role === "model") contents.shift();
  contents.push({ role: "user", parts: [{ text: message }] });

  const response = await fetch(
    `${GEMINI_API}/models/${CHAT_MODEL}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          thinkingConfig: { thinkingLevel: "low" },
          maxOutputTokens: 1024,
        },
      }),
    },
  );

  if (!response.ok || !response.body) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Gemini chat failed (${response.status}): ${detail}`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const body = response.body;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = body.getReader();
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload) continue;
            let json: {
              candidates?: Array<{
                content?: { parts?: Array<{ text?: string; thought?: boolean }> };
              }>;
            };
            try {
              json = JSON.parse(payload);
            } catch {
              continue; // not a complete JSON line — skip
            }
            const parts = json.candidates?.[0]?.content?.parts ?? [];
            for (const part of parts) {
              // Skip thought parts and empty signature chunks — stream the
              // answer text only.
              if (part.text && part.thought !== true) {
                controller.enqueue(encoder.encode(part.text));
              }
            }
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}

/** Chat requests allowed per IP per hour. Generous for humans, hostile to scripts. */
const CHAT_RATE_LIMIT_PER_HOUR = 30;

const RATE_LIMIT_UPSERT = `
  INSERT INTO chat_rate_limits (ip, window_start, count)
  VALUES ($1, NOW(), 1)
  ON CONFLICT (ip) DO UPDATE SET
    count = CASE
      WHEN chat_rate_limits.window_start < NOW() - INTERVAL '1 hour' THEN 1
      ELSE chat_rate_limits.count + 1
    END,
    window_start = CASE
      WHEN chat_rate_limits.window_start < NOW() - INTERVAL '1 hour' THEN NOW()
      ELSE chat_rate_limits.window_start
    END
  RETURNING count`;

/**
 * Sliding-window rate limit for /api/chat, stored in Postgres so it works
 * across serverless instances (in-memory counters are per-instance on Vercel).
 * Self-heals if the table is missing — e.g. a deploy before the first ingest.
 * Fails open: a broken counter should never take the assistant offline.
 */
export async function checkChatRateLimit(ip: string): Promise<boolean> {
  const createTable = `CREATE TABLE IF NOT EXISTS chat_rate_limits (
    ip TEXT PRIMARY KEY,
    window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    count INTEGER NOT NULL DEFAULT 1
  )`;

  try {
    const rows = await query<{ count: number }>(RATE_LIMIT_UPSERT, [ip]);
    return (rows[0]?.count ?? 0) <= CHAT_RATE_LIMIT_PER_HOUR;
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") {
      try {
        await query(createTable);
        const rows = await query<{ count: number }>(RATE_LIMIT_UPSERT, [ip]);
        return (rows[0]?.count ?? 0) <= CHAT_RATE_LIMIT_PER_HOUR;
      } catch (retryError) {
        console.error("Rate limit retry failed:", retryError);
        return true;
      }
    }
    console.error("Rate limit check failed:", error);
    return true;
  }
}