import { ZodError } from "zod";
import { liveGenerator } from "@/lib/ai/provider";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { handleChat } from "@/lib/ai/service";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(20, 60_000);
const MAX_BODY_BYTES = 8 * 1024;

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** Rejects cross-site POSTs: the Origin, when present, must match the request host. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; still rate limited and validated
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Cross-origin requests are not allowed." }, 403);
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return json({ error: "Content-Type must be application/json." }, 415);
  }
  const rl = limiter.check(clientKey(req));
  if (!rl.allowed) {
    return json({ error: "Too many requests. Please wait a minute." }, 429, { "Retry-After": String(Math.ceil(rl.resetMs / 1000)) });
  }
  const limited = await readLimitedText(req, MAX_BODY_BYTES);
  if (!limited.ok) return json({ error: "Request body too large." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(limited.text);
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  try {
    const result = await handleChat(body, liveGenerator());
    return json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return json({ error: err.issues[0]?.message ?? "Invalid request." }, 400);
    }
    // Never echo internal errors or provider details to the client.
    console.error("ai/chat failed:", err instanceof Error ? err.name : "unknown");
    return json({ error: "The assistant is unavailable right now." }, 502);
  }
}
