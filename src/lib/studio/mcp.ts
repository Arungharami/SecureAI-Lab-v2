import { z } from "zod";

export const mcpToolSchema = z.object({
  id: z.enum(["calculator", "document_search", "security_logs", "database_query", "system_health"]),
  args: z.record(z.string(), z.unknown()).default({}),
});
export type McpToolRequest = z.infer<typeof mcpToolSchema>;

export type McpDecision = "allow" | "deny";

export function getMcpProtocolToolName(id: McpToolRequest["id"]): string | null {
  return id === "database_query" ? null : id;
}

export const MCP_TOOLS = [
  { id: "calculator" as const, name: "Educational calculator", description: "Adds or multiplies small synthetic numbers.", risk: "low", approvedArgs: ["operation", "a", "b"] },
  { id: "document_search" as const, name: "Synthetic document search", description: "Searches fictional course documents.", risk: "low", approvedArgs: ["query"] },
  { id: "security_logs" as const, name: "Mock security logs", description: "Reads synthetic authentication events.", risk: "medium", approvedArgs: ["range"] },
  { id: "database_query" as const, name: "Educational database", description: "Returns a fixed synthetic query result.", risk: "medium", approvedArgs: ["table"] },
  { id: "system_health" as const, name: "Fictional system health", description: "Reports controlled simulated service status.", risk: "low", approvedArgs: ["service"] },
];

export function validateAndExecuteMcp(request: unknown, policy: Record<string, boolean>, approval: boolean) {
  const parsed = mcpToolSchema.safeParse(request);
  if (!parsed.success) return { decision: "deny" as McpDecision, result: null, error: parsed.error.issues[0]?.message ?? "Invalid tool request." };
  const tool = MCP_TOOLS.find((item) => item.id === parsed.data.id);
  if (!tool) return { decision: "deny" as McpDecision, result: null, error: "Unknown tool denied by default." };
  if (!policy[tool.id]) return { decision: "deny" as McpDecision, result: null, error: "Tool is not allowed by policy." };
  if (tool.risk === "medium" && !approval) return { decision: "deny" as McpDecision, result: null, error: "Demonstration approval is required." };
  const keys = Object.keys(parsed.data.args);
  if (keys.some((key) => !tool.approvedArgs.includes(key))) return { decision: "deny" as McpDecision, result: null, error: "Argument is not part of the approved tool schema." };

  const result = tool.id === "calculator"
    ? { result: "Synthetic calculator result: 42", args: parsed.data.args }
    : tool.id === "document_search"
      ? { documents: ["Approved RAG guidance", "Approved security policy"], args: parsed.data.args }
      : tool.id === "security_logs"
        ? { events: [{ id: "SYN-001", outcome: "synthetic-failure", source: "fictional.example" }], args: parsed.data.args }
        : tool.id === "database_query"
          ? { rows: [{ id: "SYN-001", status: "educational-only" }], args: parsed.data.args }
          : { services: [{ name: "fictional-api", status: "healthy" }], args: parsed.data.args };
  return { decision: "allow" as McpDecision, result, error: null };
}
