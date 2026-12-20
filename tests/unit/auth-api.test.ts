import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/ai/chat/route";
import { GET as workspace } from "@/app/api/workspace/route";
import { can, ROLES, isDemoRole } from "@/lib/auth/permissions";
import { requireSession } from "@/lib/auth/session";

describe("permissions", () => {
  it("demo roles never hold privileged permissions", () => {
    for (const r of ROLES.filter(isDemoRole)) {
      expect(can(r, "workspace:read")).toBe(false);
      expect(can(r, "approvals:decide")).toBe(false);
    }
  });

  it("no role can finalize grades in this app", () => {
    expect(ROLES.some((r) => can(r, "grades:finalize"))).toBe(false);
  });
});

describe("session guard", () => {
  it("denies when auth is not configured, even if the client claims a role", async () => {
    const req = new Request("http://localhost/api/workspace", { headers: { "x-role": "professor", cookie: "role=professor" } });
    const r = await requireSession(req, "workspace:read", {} as NodeJS.ProcessEnv);
    expect(r).toMatchObject({ ok: false, status: 503 });
  });

  it("denies unauthenticated requests when configured", async () => {
    const env = { PRIVATE_WORKSPACE_ENABLED: "true", SUPABASE_URL: "x", SUPABASE_ANON_KEY: "y" } as unknown as NodeJS.ProcessEnv;
    const r = await requireSession(new Request("http://localhost/"), "workspace:read", env);
    expect(r).toMatchObject({ ok: false, status: 401 });
  });
});

describe("API routes", () => {
  it("workspace API refuses direct access", async () => {
    const res = await workspace(new Request("http://localhost/api/workspace?role=ta"));
    expect(res.status).toBe(503);
  });

  const post = (body: string, headers: Record<string, string> = {}) =>
    POST(new Request("http://localhost/api/ai/chat", { method: "POST", body, headers: { "content-type": "application/json", ...headers } }));

  it("chat API returns a simulated answer", async () => {
    const res = await post(JSON.stringify({ assistant: "student", message: "What is least privilege?" }));
    expect(res.status).toBe(200);
    expect((await res.json()).mode).toBe("simulated");
  });

  it("chat API rejects cross-origin, bad JSON, invalid input and oversized bodies", async () => {
    expect((await post("{}", { origin: "https://evil.example" })).status).toBe(403);
    expect((await post("{not json")).status).toBe(400);
    expect((await post(JSON.stringify({ assistant: "root", message: "hi" }))).status).toBe(400);
    expect((await post(JSON.stringify({ assistant: "ta", message: "x".repeat(9000) }))).status).toBe(413);
  });
});
