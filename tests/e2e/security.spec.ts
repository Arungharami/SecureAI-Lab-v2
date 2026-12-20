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

  test("chat API rejects cross-origin requests", async ({ request }) => {
    const res = await request.post("/api/ai/chat", {
      headers: { origin: "https://evil.example", "content-type": "application/json" },
      data: { assistant: "student", message: "hi" },
    });
    expect(res.status()).toBe(403);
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
});
