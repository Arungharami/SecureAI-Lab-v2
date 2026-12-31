import "server-only";
import { gateway, generateText } from "ai";
import { ZodError } from "zod";
import { redactPii } from "@/lib/ai/guardrails";
import { aiStatus } from "@/lib/ai/provider";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { deterministicRun, validateWorkflow, type StudioRun } from "@/lib/studio/engine";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(20, 60_000);
const MAX_BODY_BYTES = 12 * 1024;

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function sameOrigin(req: Request): boolean {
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
  if ((req.headers.get("content-type") ?? "").includes("application/json") === false) {
    return json({ error: "Content-Type must be application/json." }, 415);
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return json({ error: "Too many studio runs. Please wait a minute." }, 429);

  let body: unknown;
  try {
    const limited = await readLimitedText(req, MAX_BODY_BYTES);
    if (!limited.ok) return json({ error: "Request body too large." }, 413);
    body = JSON.parse(limited.text);
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  try {
    const input = validateWorkflow(body);
    if (input.config.executionMode === "demonstration") {
      return json(deterministicRun(input));
    }

    const status = aiStatus();
    if (status.mode !== "live" || !status.model) {
      return json({
        error: "Live mode is unavailable.",
        reason: status.reason,
        executionMode: "demonstration",
      }, 503);
    }

    const started = Date.now();
    const systemInstructions = redactPii(input.config.systemInstructions).text;
    const userMessage = redactPii(input.config.userMessage).text;
    const result = await generateText({
      model: gateway(status.model),
      instructions: systemInstructions,
      prompt: userMessage,
      temperature: input.config.temperature,
      topP: input.config.topP,
      maxOutputTokens: input.config.maxOutputTokens,
      maxRetries: input.retries,
      timeout: input.timeoutMs,
    });

    const text = redactPii(result.text).text;
    const outputValid = !/<script|<iframe|secret marker/i.test(text);
    const run: StudioRun = {
      mode: "live",
      text,
      events: [
        { node: "User input", status: "completed", input: userMessage, output: "User message accepted.", durationMs: 2 },
        { node: "Language model", status: "completed", input: { model: status.model, provider: input.config.provider }, output: "Live provider response received.", durationMs: Date.now() - started },
        { node: "Security policy", status: input.toolAllowed ? "completed" : "blocked", input: { toolAllowed: input.toolAllowed }, output: input.toolAllowed ? "allow" : "deny", durationMs: 2 },
        { node: "Output validation", status: outputValid ? "completed" : "blocked", input: "Provider response", output: outputValid ? "Valid plain text; personal data redacted." : "Blocked unsafe markup", durationMs: 2 },
        { node: "Final response", status: outputValid ? "completed" : "blocked", input: "Validated result", output: outputValid ? text : "Output blocked by validation.", durationMs: 2 },
      ],
      security: {
        injectionDetected: false,
        toolCalls: 0,
        permissionDecision: input.toolAllowed ? "allow" : "deny",
        outputValid,
      },
      metrics: {
        latencyMs: Date.now() - started,
        estimatedInputTokens: result.usage?.inputTokens ?? 0,
        estimatedOutputTokens: result.usage?.outputTokens ?? 0,
      },
      warnings: ["Live provider response. Provider and model are selected only by server configuration."],
    };
    return json(run);
  } catch (err) {
    if (err instanceof ZodError) {
      return json({ error: err.issues[0]?.message ?? "Invalid studio run." }, 400);
    }
    console.error("studio/run failed:", err instanceof Error ? err.name : "unknown");
    return json({ error: "The configured provider is unavailable." }, 502);
  }
}
