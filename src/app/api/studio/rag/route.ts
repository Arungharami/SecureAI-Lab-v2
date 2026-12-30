import "server-only";
import { embedMany, gateway } from "ai";
import { z } from "zod";
import { redactPii } from "@/lib/ai/guardrails";
import { aiStatus } from "@/lib/ai/provider";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { chunkDocuments, SYNTHETIC_DOCUMENTS } from "@/lib/studio/rag";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(10, 60_000);
const MAX_BODY_BYTES = 12 * 1024;
const schema = z.object({
  query: z.string().trim().min(1).max(4000),
  chunkSize: z.number().int().min(40).max(500).default(180),
  chunkOverlap: z.number().int().min(0).max(200).default(20),
  topK: z.number().int().min(1).max(10).default(3),
});

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

function cosine(a: number[], b: number[]) {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  let an = 0;
  let bn = 0;
  for (let i = 0; i < length; i++) {
    dot += a[i] * b[i];
    an += a[i] * a[i];
    bn += b[i] * b[i];
  }
  return an && bn ? dot / (Math.sqrt(an) * Math.sqrt(bn)) : 0;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return Response.json({ error: "Too many embedding requests." }, { status: 429 });

  let body: unknown;
  try {
    const limited = await readLimitedText(req, MAX_BODY_BYTES);
    if (!limited.ok) return Response.json({ error: "Request body too large." }, { status: 413 });
    body = JSON.parse(limited.text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid RAG request." }, { status: 400 });
  const ai = aiStatus();
  if (ai.mode !== "live" || !ai.model) {
    return Response.json({ error: "Live embeddings are unavailable.", reason: ai.reason, mode: "demonstration" }, { status: 503 });
  }

  const embeddingModelId = process.env.AI_EMBEDDING_MODEL || "openai/text-embedding-3-small";
  const authorized = SYNTHETIC_DOCUMENTS.filter((document) => document.allowed);
  const chunks = chunkDocuments(authorized, parsed.data.chunkSize, parsed.data.chunkOverlap).filter((chunk) => chunk.trusted);
  if (!chunks.length) return Response.json({ error: "The corpus produced no authorized chunks." }, { status: 422 });

  try {
    const query = redactPii(parsed.data.query).text;
    const values = [query, ...chunks.map((chunk) => chunk.text)];
    const result = await embedMany({
      model: gateway.embeddingModel(embeddingModelId),
      values,
      maxRetries: 1,
      abortSignal: AbortSignal.timeout(20_000),
    });
    const queryVector = result.embeddings[0];
    const retrieved = chunks.map((chunk, index) => ({
      ...chunk,
      score: cosine(queryVector, result.embeddings[index + 1]),
      embeddingDimensions: queryVector.length,
    })).sort((a, b) => b.score - a.score).slice(0, parsed.data.topK);
    return Response.json({
      mode: "live",
      embeddingModel: embeddingModelId,
      query,
      retrieved,
      usage: result.usage,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("studio/rag embeddings failed:", err instanceof Error ? err.name : "unknown");
    return Response.json({ error: "The configured embedding provider is unavailable." }, { status: 502 });
  }
}
