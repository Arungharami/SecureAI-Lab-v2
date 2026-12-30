import "server-only";
import { z } from "zod";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { executeWorkflowGraph, workflowGraphSchema } from "@/lib/studio/engine";
import { consumeApproval } from "@/lib/studio/approval-store";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(20, 60_000);
const requestSchema = z.object({
  graph: workflowGraphSchema,
  message: z.string().trim().min(1).max(4000),
  toolAllowed: z.boolean(),
  humanApproved: z.boolean(),
  maxToolCalls: z.number().int().min(1).max(10).default(3),
  maxDurationMs: z.number().int().min(100).max(30000).default(20000),
  approvalId: z.string().trim().min(1).max(200).optional(),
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

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return Response.json({ error: "Too many executions. Please wait a minute." }, { status: 429 });

  let body: unknown;
  try {
    const limited = await readLimitedText(req, 32 * 1024);
    if (!limited.ok) return Response.json({ error: "Workflow request too large." }, { status: 413 });
    body = JSON.parse(limited.text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid workflow execution." }, { status: 400 });
  const containsApproval = parsed.data.graph.nodes.some((node) => node.type === "approval");
  if (containsApproval) {
    if (!parsed.data.approvalId || !consumeApproval(ip, parsed.data.approvalId, parsed.data.graph)) {
      return Response.json({ error: "A valid demonstration approval token is required for this workflow." }, { status: 403 });
    }
  }
  const started = Date.now();
  let cancelled = false;
  const timeout = setTimeout(() => { cancelled = true; }, parsed.data.maxDurationMs);
  const result = executeWorkflowGraph(parsed.data.graph, {
    message: parsed.data.message,
    toolAllowed: parsed.data.toolAllowed,
    humanApproved: parsed.data.humanApproved,
    maxToolCalls: parsed.data.maxToolCalls,
    isCancelled: () => cancelled || req.signal.aborted,
  });
  clearTimeout(timeout);
  if (Date.now() - started > parsed.data.maxDurationMs) {
    return Response.json({ status: "blocked", text: "Execution exceeded the maximum duration.", events: result.events, toolCalls: result.toolCalls, maxToolCalls: result.maxToolCalls }, { status: 408 });
  }
  return Response.json(result, { status: 200, headers: { "Cache-Control": "no-store" } });
}
