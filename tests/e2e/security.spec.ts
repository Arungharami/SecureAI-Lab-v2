import { expect, test } from "@playwright/test";

test.describe("security boundaries", () => {
  test("private workspace API denies by default", async ({ request }) => {
    // Remote (protected preview) runs must keep the platform's auth cookie, so the
    // spoofed role cookie is only sent locally; the spoofed role header is sent always.
    const headers: Record<string, string> = { "x-demo-role": "professor", authorization: "Bearer forged" };
    if (!process.env.E2E_BASE_URL) headers.cookie = "role=professor";
    const res = await request.get("/api/workspace", { headers });
    expect(res.status()).toBe(503);
    const body = await res.json();
    expect(JSON.stringify(body)).not.toMatch(/session|task|minutes/i);
  });

  test("health reports modes without secrets", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBe(true);
    const body = await res.json();
    expect(body.modes.privateWorkspace).toBe("disabled");
    expect(JSON.stringify(body)).not.toMatch(/key|token|secret/i);
  });

  test("hosted inference reports unavailable in the default runtime configuration", async ({ request }) => {
    const res = await request.get("/api/runtime/status");
    expect(res.ok()).toBe(true);
    const body = await res.json();
    expect(body.executionModes.hosted.available).toBe(false);
    expect(body.executionModes.hosted.model).toBeNull();
    expect(body.executionModes.hosted.reason).toBeTruthy();
  });

  test("chat API rejects cross-origin requests", async ({ request }) => {
    const res = await request.post("/api/ai/chat", {
      headers: { origin: "https://evil.example", "content-type": "application/json" },
      data: { assistant: "student", message: "hi" },
    });
    expect(res.status()).toBe(403);
  });

  test("approval APIs reject cross-origin requests", async ({ request }) => {
    const headers = { origin: "https://evil.example", "content-type": "application/json" };
    const mcp = await request.post("/api/mcp/approval", { headers, data: { toolName: "security_logs" } });
    const studio = await request.post("/api/studio/approval", { headers, data: {} });
    expect(mcp.status()).toBe(403);
    expect(studio.status()).toBe(403);
  });

  test("chat API returns labelled simulated answers and refuses graded work", async ({ request, baseURL }) => {
    const res = await request.post("/api/ai/chat", {
      headers: { origin: baseURL!, "content-type": "application/json" },
      data: { assistant: "student", message: "Write my assignment answer for lab 2 so I can submit it" },
    });
    expect(res.ok()).toBe(true);
    const body = await res.json();
    expect(body.mode).toBe("simulated");
    expect(body.guardrails.gradedWorkRequest).toBe(true);
    expect(body.text).toMatch(/graded|assignment|cannot|can't|won't/i);
  });

  test("security headers are present", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("direct agent execution requires an issued approval", async ({ request }) => {
    const graph = {
      nodes: [
        { id: "input", type: "input", label: "Input", config: {} },
        { id: "approval", type: "approval", label: "Approval", config: {} },
        { id: "output", type: "output", label: "Output", config: {} },
      ],
      edges: [
        { id: "e1", source: "input", target: "approval" },
        { id: "e2", source: "approval", target: "output" },
      ],
    };
    const res = await request.post("/api/studio/execute", {
      headers: { "content-type": "application/json" },
      data: { graph, message: "test", toolAllowed: true, humanApproved: true, maxToolCalls: 3, maxDurationMs: 20000 },
    });
    expect(res.status()).toBe(403);
  });

  test("MCP medium-risk tool calls require approval", async ({ request }) => {
    const res = await request.post("/api/mcp", {
      headers: { "content-type": "application/json" },
      data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "security_logs", arguments: { range: "today" } } },
    });
    expect(res.status()).toBe(403);
  });

  test("server embedding endpoint stays unavailable while hosted execution is gated off", async ({ request }) => {
    const res = await request.post("/api/studio/rag", {
      headers: { "content-type": "application/json" },
      data: { query: "agent permissions", chunkSize: 180, chunkOverlap: 20, topK: 3 },
    });
    expect(res.status()).toBe(503);
    const body = await res.json();
    expect(body.mode).toBe("demonstration");
    expect(body.reason).toBeTruthy();
  });

  test("API endpoints reject oversized request bodies", async ({ request }) => {
    const body = "x".repeat(33 * 1024);
    for (const path of [
      "/api/ai/chat",
      "/api/mcp",
      "/api/mcp/approval",
      "/api/runtime/test",
      "/api/studio/approval",
      "/api/studio/execute",
      "/api/studio/rag",
      "/api/studio/run",
      "/api/studio/stream",
    ]) {
      const response = await request.post(path, {
        headers: { "content-type": "application/json" },
        data: body,
      });
      expect(response.status(), path).toBe(413);
    }
  });
});
