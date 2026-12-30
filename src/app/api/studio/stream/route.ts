import "server-only";
import { gateway, streamText } from "ai";
import { z } from "zod";
import { redactPii } from "@/lib/ai/guardrails";
import { aiStatus } from "@/lib/ai/provider";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(10, 60_000);
const requestSchema = z.object({
  model: z.string().trim().min(1).max(160),
  system: z.string().max(4000).default(""),
  prompt: z.string().trim().min(1).max(4000),
  temperature: z.number().min(0).max(2).default(0.3),
  topP: z.number().min(0).max(1).default(0.9),
  maxOutputTokens: z.number().int().min(16).max(4000).default(600),
});

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Cross-origin requests are not allowed." }, 403);
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json({ error: "Content-Type must be application/json." }, 415);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return json({ error: "Too many streaming requests. Please wait a minute." }, 429);

  let body: unknown;
  try {
    const limited = await readLimitedText(req, 12 * 1024);
    if (!limited.ok) return json({ error: "Request body too large." }, 413);
    body = JSON.parse(limited.text);
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "Invalid stream request." }, 400);
  const status = aiStatus();
  if (status.mode !== "live" || !status.model) {
    return json({ error: "Live inference is unavailable.", reason: status.reason }, 503);
  }

  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 20_000);
  req.signal.addEventListener("abort", () => abort.abort(), { once: true });

  try {
    const result = streamText({
      model: gateway(parsed.data.model || status.model),
      instructions: redactPii(parsed.data.system).text,
      prompt: redactPii(parsed.data.prompt).text,
      temperature: parsed.data.temperature,
      topP: parsed.data.topP,
      maxOutputTokens: parsed.data.maxOutputTokens,
      maxRetries: 1,
      abortSignal: abort.signal,
    });
    const text = await result.text;
    clearTimeout(timeout);
    return new Response(redactPii(text).text, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "X-SecureAI-Execution": "live",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    clearTimeout(timeout);
    console.error("studio/stream failed:", err instanceof Error ? err.name : "unknown");
    return json({ error: "The configured model provider is unavailable." }, 502);
  }
}
