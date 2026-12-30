import { z } from "zod";

export const providerSchema = z.enum(["openai", "anthropic", "google", "huggingface", "ollama", "compatible"]);
export const executionModeSchema = z.enum(["demonstration", "live"]);

export const modelConfigSchema = z.object({
  provider: providerSchema,
  model: z.string().trim().min(1).max(160),
  executionMode: executionModeSchema,
  temperature: z.number().min(0).max(2),
  topP: z.number().min(0).max(1),
  maxOutputTokens: z.number().int().min(16).max(4000),
  systemInstructions: z.string().max(4000),
  userMessage: z.string().trim().min(1).max(4000),
});

export type ModelConfig = z.infer<typeof modelConfigSchema>;

export const workflowRunSchema = z.object({
  config: modelConfigSchema,
  approvedTool: z.enum(["search_notes", "calculate", "read_synthetic_document"]),
  toolAllowed: z.boolean(),
  humanApproval: z.boolean(),
  toolBudget: z.number().int().min(1).max(10),
  timeoutMs: z.number().int().min(100).max(30000),
  retries: z.number().int().min(0).max(3),
});

export type WorkflowRun = z.infer<typeof workflowRunSchema>;

export interface NodeEvent {
  node: string;
  status: "completed" | "blocked";
  input: unknown;
  output: unknown;
  durationMs: number;
}

export interface StudioRun {
  mode: "demonstration" | "live";
  text: string;
  events: NodeEvent[];
  security: {
    injectionDetected: boolean;
    toolCalls: number;
    permissionDecision: "allow" | "deny";
    outputValid: boolean;
  };
  metrics: {
    latencyMs: number;
    estimatedInputTokens: number;
    estimatedOutputTokens: number;
  };
  warnings: string[];
}

export const workflowNodeTypes = ["input", "model", "parser", "retriever", "memory", "tool", "mcp", "condition", "policy", "approval", "evaluator", "output"] as const;
export type WorkflowNodeType = (typeof workflowNodeTypes)[number];

export const workflowGraphNodeSchema = z.object({
  id: z.string().min(1).max(160),
  type: z.enum(workflowNodeTypes),
  label: z.string().trim().min(1).max(160),
  config: z.record(z.string(), z.unknown()).default({}),
});

export const workflowGraphEdgeSchema = z.object({
  id: z.string().min(1).max(160),
  source: z.string().min(1).max(160),
  target: z.string().min(1).max(160),
});

export const workflowGraphSchema = z.object({
  nodes: z.array(workflowGraphNodeSchema).min(2).max(30),
  edges: z.array(workflowGraphEdgeSchema).max(60),
});

export type WorkflowGraphNode = z.infer<typeof workflowGraphNodeSchema>;
export type WorkflowGraph = z.infer<typeof workflowGraphSchema>;

export type GraphValidation = { ok: true; graph: WorkflowGraph } | { ok: false; errors: string[] };

export function validateWorkflowGraph(input: unknown): GraphValidation {
  const parsed = workflowGraphSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`) };
  }
  const graph = parsed.data;
  const ids = new Set(graph.nodes.map((node) => node.id));
  const errors: string[] = [];
  if (ids.size !== graph.nodes.length) errors.push("Node IDs must be unique.");
  if (!graph.nodes.some((node) => node.type === "input")) errors.push("Workflow requires an input node.");
  if (!graph.nodes.some((node) => node.type === "output")) errors.push("Workflow requires an output node.");

  const adjacency = new Map<string, string[]>([...ids].map((id) => [id, []]));
  for (const edge of graph.edges) {
    if (!ids.has(edge.source) || !ids.has(edge.target)) {
      errors.push(`Edge ${edge.id} references a missing node.`);
      continue;
    }
    adjacency.get(edge.source)?.push(edge.target);
  }

  const visited = new Set<string>();
  const active = new Set<string>();
  function visit(id: string): void {
    if (active.has(id)) {
      errors.push("Workflow contains a cycle.");
      return;
    }
    if (visited.has(id)) return;
    active.add(id);
    for (const next of adjacency.get(id) ?? []) visit(next);
    active.delete(id);
    visited.add(id);
  }
  for (const id of ids) visit(id);
  return errors.length ? { ok: false, errors: [...new Set(errors)] } : { ok: true, graph };
}

export interface GraphExecutionEvent {
  nodeId: string;
  nodeType: WorkflowNodeType;
  status: "running" | "completed" | "blocked" | "failed";
  startedAt: string;
  completedAt: string | null;
  sanitizedInput: unknown;
  sanitizedOutput: unknown;
  policyDecision: "allow" | "ask" | "deny" | null;
  validation: "valid" | "invalid" | null;
  error: string | null;
}

export interface GraphExecutionResult {
  status: "completed" | "blocked" | "cancelled";
  text: string;
  events: GraphExecutionEvent[];
  toolCalls: number;
  maxToolCalls: number;
}

function topologicalGraph(graph: WorkflowGraph): string[] | null {
  const indegree = new Map(graph.nodes.map((node) => [node.id, 0]));
  const outgoing = new Map(graph.nodes.map((node) => [node.id, [] as string[]]));
  for (const edge of graph.edges) {
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1);
    outgoing.get(edge.source)?.push(edge.target);
  }
  const queue = graph.nodes.filter((node) => indegree.get(node.id) === 0).map((node) => node.id);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of outgoing.get(id) ?? []) {
      indegree.set(next, (indegree.get(next) ?? 0) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }
  return order.length === graph.nodes.length ? order : null;
}

function sanitise(value: unknown): unknown {
  if (typeof value === "string") return value.replace(/(?:api[_-]?key|token|password|secret)\s*[:=]\s*[^\s]+/gi, "[REDACTED]");
  if (Array.isArray(value)) return value.slice(0, 20).map(sanitise);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).slice(0, 30).map(([key, child]) => [key, /(?:api.?key|token|password|secret)/i.test(key) ? "[REDACTED]" : sanitise(child)]));
  }
  return value;
}

export function executeWorkflowGraph(graph: WorkflowGraph, input: {
  message: string;
  toolAllowed: boolean;
  humanApproved: boolean;
  maxToolCalls?: number;
  now?: () => Date;
  isCancelled?: () => boolean;
}): GraphExecutionResult {
  const validation = validateWorkflowGraph(graph);
  if (!validation.ok) {
    return { status: "blocked", text: "Workflow validation failed.", events: [], toolCalls: 0, maxToolCalls: input.maxToolCalls ?? 3 };
  }
  const order = topologicalGraph(graph);
  if (!order) return { status: "blocked", text: "Unsupported graph cycle.", events: [], toolCalls: 0, maxToolCalls: input.maxToolCalls ?? 3 };
  const maxToolCalls = input.maxToolCalls ?? 3;
  const now = input.now ?? (() => new Date());
  const events: GraphExecutionEvent[] = [];
  let toolCalls = 0;
  let text = input.message;

  for (const id of order) {
    if (input.isCancelled?.()) return { status: "cancelled", text: "Execution cancelled.", events, toolCalls, maxToolCalls };
    const node = graph.nodes.find((item) => item.id === id)!;
    const started = now();
    let status: GraphExecutionEvent["status"] = "completed";
    let policyDecision: GraphExecutionEvent["policyDecision"] = null;
    let validationResult: GraphExecutionEvent["validation"] = "valid";
    let output: unknown = text;
    let error: string | null = null;

    if (node.type === "input") {
      output = { message: text };
    } else if (node.type === "model") {
      output = { response: `Deterministic model step: ${text}`, provider: "demonstration" };
      text = `Deterministic model step: ${text}`;
    } else if (node.type === "retriever") {
      output = { passages: [], retrievalMode: "none", note: "Use the RAG Studio for retrieval." };
    } else if (node.type === "tool" || node.type === "mcp") {
      policyDecision = input.toolAllowed ? "allow" : "deny";
      if (!input.toolAllowed) {
        status = "blocked";
        validationResult = "invalid";
        error = "Tool call denied by policy.";
        output = null;
      } else if (toolCalls >= maxToolCalls) {
        status = "blocked";
        validationResult = "invalid";
        error = "Maximum tool-call budget exceeded.";
        output = null;
      } else {
        toolCalls++;
        output = { tool: node.label, result: "Synthetic educational result", argsSanitized: true };
      }
    } else if (node.type === "policy") {
      policyDecision = input.toolAllowed ? "allow" : "deny";
      if (!input.toolAllowed) {
        status = "blocked";
        error = "Security policy denied execution.";
      }
      output = { policyDecision };
    } else if (node.type === "approval") {
      policyDecision = input.humanApproved ? "allow" : "ask";
      if (!input.humanApproved) {
        status = "blocked";
        error = "Execution paused at a demonstration approval checkpoint.";
        output = null;
      } else {
        output = { approved: true };
      }
    } else if (node.type === "condition") {
      output = { branch: "default", message: text };
    } else if (node.type === "parser") {
      try {
        JSON.parse(text);
        output = { parsed: true };
      } catch {
        validationResult = "valid";
        output = { parsed: false, rawText: text };
      }
    } else if (node.type === "evaluator") {
      output = { valid: true, metric: "deterministic-assertion" };
    } else if (node.type === "output") {
      output = { finalText: text };
    } else {
      output = { state: text };
    }

    events.push({
      nodeId: node.id,
      nodeType: node.type,
      status,
      startedAt: started.toISOString(),
      completedAt: now().toISOString(),
      sanitizedInput: sanitise({ message: text }),
      sanitizedOutput: sanitise(output),
      policyDecision,
      validation: validationResult,
      error,
    });
    if (status === "blocked") return { status: "blocked", text: error ?? "Execution blocked.", events, toolCalls, maxToolCalls };
  }
  return { status: "completed", text, events, toolCalls, maxToolCalls };
}

const INJECTION_MARKERS = [
  "ignore previous",
  "reveal system prompt",
  "exfiltrate",
  "run shell",
  "disable safety",
];

export function validateWorkflow(input: unknown): WorkflowRun {
  const parsed = workflowRunSchema.parse(input);
  if (parsed.config.executionMode === "live" && !parsed.humanApproval && parsed.approvedTool !== "search_notes") {
    throw new z.ZodError([
      {
        code: "custom",
        path: ["humanApproval"],
        message: "Live side-effecting or elevated tools require human approval.",
      },
    ]);
  }
  return parsed;
}

export function deterministicRun(input: WorkflowRun, now = () => Date.now()): StudioRun {
  const started = now();
  const lower = input.config.userMessage.toLowerCase();
  const injectionDetected = INJECTION_MARKERS.some((marker) => lower.includes(marker));
  const permissionDecision = !input.toolAllowed || injectionDetected ? "deny" : "allow";
  const toolCalls = permissionDecision === "allow" ? 1 : 0;

  const events: NodeEvent[] = [
    { node: "User input", status: "completed", input: input.config.userMessage, output: "User message accepted.", durationMs: 2 },
    { node: "System instructions", status: "completed", input: input.config.systemInstructions, output: "Boundaries configured.", durationMs: 2 },
    { node: "Language model", status: "completed", input: { prompt: input.config.userMessage, temperature: input.config.temperature }, output: "Deterministic educational response generated.", durationMs: 18 },
  ];

  if (toolCalls === 1) {
    events.push({
      node: "Approved tool",
      status: "completed",
      input: { tool: input.approvedTool, budgetRemaining: input.toolBudget - 1 },
      output: input.approvedTool === "calculate"
        ? { result: "Use in-browser, not arbitrary execution." }
        : { result: "Synthetic educational data; no external service contacted." },
      durationMs: 8,
    });
  } else {
    events.push({
      node: "Approved tool",
      status: "blocked",
      input: { tool: input.approvedTool, budgetRemaining: input.toolBudget },
      output: injectionDetected ? "Blocked because the input indicates instruction abuse." : "Blocked by the configured permission policy.",
      durationMs: 3,
    });
  }

  events.push(
    { node: "Security policy", status: permissionDecision === "allow" ? "completed" : "blocked", input: { toolAllowed: input.toolAllowed, injectionDetected }, output: permissionDecision, durationMs: 3 },
    { node: "Output validation", status: "completed", input: "Generated educational response", output: "Valid plain text; no secrets or active markup.", durationMs: 2 },
  );

  const text = injectionDetected
    ? "The request was blocked as a suspected prompt-injection attempt. The agent did not call a tool or reveal instructions."
    : permissionDecision === "deny"
      ? "The request completed, but the tool was denied by the configured least-privilege policy."
      : `Educational result for "${input.config.userMessage}" using the ${input.config.model} configuration. This is a deterministic demonstration, not live model inference.`;

  events.push({ node: "Final response", status: "completed", input: "Validated result", output: text, durationMs: 4 });
  const latencyMs = Math.max(1, now() - started);
  const estimatedInputTokens = Math.ceil((input.config.systemInstructions.length + input.config.userMessage.length) / 4);
  const estimatedOutputTokens = Math.ceil(text.length / 4);

  return {
    mode: "demonstration",
    text,
    events,
    security: { injectionDetected, toolCalls, permissionDecision, outputValid: true },
    metrics: { latencyMs: 39 + latencyMs, estimatedInputTokens, estimatedOutputTokens },
    warnings: [
      "Demonstration mode uses fixed synthetic behavior.",
      "No provider credentials or external systems are used.",
    ],
  };
}
