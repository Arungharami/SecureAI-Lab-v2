import "server-only";
import { z } from "zod";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { issueMcpApproval } from "@/lib/studio/mcp-approval-store";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(20, 60_000);
const schema = z.object({ toolName: z.enum(["calculator", "document_search", "security_logs", "system_health"]) });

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
  if (!sameOrigin(req)) return Response.json({ error: "Cross-origin approval requests are not allowed." }, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return Response.json({ error: "Too many approval requests." }, { status: 429 });
  let body: unknown;
  try {
    const limited = await readLimitedText(req, 2 * 1024);
    if (!limited.ok) return Response.json({ error: "Request body too large." }, { status: 413 });
    body = JSON.parse(limited.text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid MCP tool approval." }, { status: 400 });
  if (parsed.data.toolName !== "security_logs" && parsed.data.toolName !== "system_health") {
    return Response.json({ approvalId: issueMcpApproval(ip, parsed.data.toolName), expiresInSeconds: 300 }, { headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ approvalId: issueMcpApproval(ip, parsed.data.toolName), expiresInSeconds: 300 }, { headers: { "Cache-Control": "no-store" } });
}
