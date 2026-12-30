import "server-only";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createRateLimiter } from "@/lib/ai/rate-limit";
import { consumeMcpApproval } from "@/lib/studio/mcp-approval-store";
import { readLimitedText } from "@/lib/http/read-limited-text";

const limiter = createRateLimiter(30, 60_000);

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
  if (!sameOrigin(req)) return Response.json({ error: "Cross-origin MCP requests are not allowed." }, { status: 403 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
  const rl = limiter.check(ip);
  if (!rl.allowed) return Response.json({ error: "Too many MCP requests." }, { status: 429 });
  const limited = await readLimitedText(req.clone(), 12 * 1024);
  if (!limited.ok) return Response.json({ error: "MCP request body too large." }, { status: 413 });
  let rpc: unknown;
  try {
    rpc = JSON.parse(limited.text);
  } catch {
    return Response.json({ error: "Invalid JSON-RPC request." }, { status: 400 });
  }
  const method = (rpc as { method?: unknown })?.method;
  if (method === "tools/call") {
    const params = (rpc as { params?: { name?: unknown } }).params;
    const toolName = typeof params?.name === "string" ? params.name : "";
    if (!["calculator", "document_search", "security_logs", "system_health"].includes(toolName)) {
      return Response.json({ error: "Unapproved MCP tool." }, { status: 403 });
    }
    if (toolName === "security_logs" || toolName === "system_health") {
      const approvalId = req.headers.get("x-mcp-approval");
      if (!approvalId || !consumeMcpApproval(ip, approvalId, toolName)) {
        return Response.json({ error: "A valid demonstration approval token is required for this MCP tool." }, { status: 403 });
      }
    }
  }

  const server = new McpServer({ name: "secureai-educational-mcp", version: "1.0.0" });

  server.registerTool("calculator", {
    title: "Educational calculator",
    description: "Adds or multiplies two small fictional numbers.",
    inputSchema: {
      operation: z.enum(["add", "multiply"]),
      a: z.number().finite().min(-1000).max(1000),
      b: z.number().finite().min(-1000).max(1000),
    },
  }, async ({ operation, a, b }) => ({
    content: [{ type: "text", text: JSON.stringify({ result: operation === "add" ? a + b : a * b, synthetic: true }) }],
  }));

  server.registerTool("document_search", {
    title: "Synthetic document search",
    description: "Searches approved fictional course documents.",
    inputSchema: { query: z.string().trim().min(1).max(200) },
  }, async ({ query }) => ({
    content: [{ type: "text", text: JSON.stringify({ documents: ["Approved RAG guidance", "Approved security policy"], query, synthetic: true }) }],
  }));

  server.registerTool("security_logs", {
    title: "Mock security logs",
    description: "Returns fictional security events.",
    inputSchema: { range: z.enum(["today", "hour"]) },
  }, async ({ range }) => ({
    content: [{ type: "text", text: JSON.stringify({ events: [{ id: "SYN-001", outcome: "synthetic-failure", source: "fictional.example" }], range }) }],
  }));

  server.registerTool("system_health", {
    title: "Synthetic system health",
    description: "Returns a fictional service status.",
    inputSchema: { service: z.enum(["fictional-api", "fictional-db"]) },
  }, async ({ service }) => ({
    content: [{ type: "text", text: JSON.stringify({ service, status: "healthy", synthetic: true }) }],
  }));

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    allowedHosts: [new URL(req.url).host],
    allowedOrigins: [new URL(req.url).origin],
    enableDnsRebindingProtection: true,
  });
  await server.connect(transport);
  return transport.handleRequest(req);
}
