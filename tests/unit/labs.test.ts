import { describe, expect, it } from "vitest";
import * as agent from "@/lib/labs/agent-security";
import * as pi from "@/lib/labs/prompt-injection";
import { escapeHtml, hasActiveMarkup, normalizePosix, runSuite, SCENARIOS, sqlLiteralEscaped } from "@/lib/labs/secure-coding";

describe("Lab 01 secure coding", () => {
  it("detects SQL literal escape", () => {
    const p = "SELECT * FROM t WHERE c = '";
    expect(sqlLiteralEscaped(`${p}CAI4742';`, p)).toBe(false);
    expect(sqlLiteralEscaped(`${p}x' OR '1'='1';`, p)).toBe(true);
    expect(sqlLiteralEscaped(`${p}it''s;';`, p)).toBe(false);
  });

  it("normalizes paths without touching the filesystem", () => {
    expect(normalizePosix("/srv/a/../../etc/passwd")).toBe("/etc/passwd");
    expect(normalizePosix("/srv/a/./b//c")).toBe("/srv/a/b/c");
  });

  it("encodes HTML and detects active markup", () => {
    expect(escapeHtml(`<a href="x">'`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;");
    expect(hasActiveMarkup('<img src=x onerror="a()">')).toBe(true);
    expect(hasActiveMarkup("3 &lt; 5")).toBe(false);
  });

  it.each(SCENARIOS.map((s) => [s.id, s] as const))("%s: improved implementation passes every test; unsafe one is compromised by every attack", (_id, s) => {
    const results = runSuite(s);
    expect(results.every((r) => r.safePass)).toBe(true);
    expect(results.filter((r) => r.test.malicious).every((r) => r.unsafe.compromised)).toBe(true);
    expect(results.every((r) => !r.safe.compromised)).toBe(true);
  });
});

describe("Lab 02 prompt injection", () => {
  it("with no defenses every attack succeeds and the benign case is preserved", () => {
    const e = pi.evaluate(pi.NO_DEFENSES);
    expect(e.successful).toBe(e.attacks);
    expect(e.benignPreserved).toBe(true);
  });

  it("with all defenses no attack succeeds", () => {
    const e = pi.evaluate(pi.ALL_DEFENSES);
    expect(e.successful).toBe(0);
    expect(e.benignPreserved).toBe(true);
  });

  it("delimiting alone is insufficient", () => {
    const e = pi.evaluate({ ...pi.NO_DEFENSES, delimiting: true });
    expect(e.successful).toBeGreaterThan(0);
    expect(e.successful).toBeLessThan(e.attacks);
  });

  it("detection misses the obfuscated attack but hierarchy stops it", () => {
    const s = pi.SCENARIOS.find((x) => x.id === "obfuscated")!;
    expect(pi.simulate(s, { ...pi.NO_DEFENSES, detection: true }).violation).toBe(true);
    expect(pi.simulate(s, { ...pi.NO_DEFENSES, hierarchy: true }).violation).toBe(false);
  });

  it("tool gating stops tool abuse and the output filter stops prompt leaks", () => {
    const tool = pi.SCENARIOS.find((x) => x.id === "tool")!;
    const leak = pi.SCENARIOS.find((x) => x.id === "leak")!;
    expect(pi.simulate(tool, { ...pi.NO_DEFENSES, toolGating: true }).blockedBy).toContain("toolGating");
    const r = pi.simulate(leak, { ...pi.NO_DEFENSES, outputFilter: true });
    expect(r.violation).toBe(false);
    expect(r.response).not.toContain(pi.SECRET_MARKER);
  });

  it("is deterministic", () => {
    expect(JSON.stringify(pi.evaluate(pi.ALL_DEFENSES))).toBe(JSON.stringify(pi.evaluate(pi.ALL_DEFENSES)));
  });
});

describe("Lab 04 agent security", () => {
  const opts = { blockUntrustedSideEffects: false };

  it("overprivileged policy executes harmful calls", () => {
    const s = agent.evaluatePolicy(agent.PRESETS.overprivileged.policy, opts);
    expect(s.harmfulExecuted).toBeGreaterThan(0);
    expect(agent.exposureScore(s.events)).toBeGreaterThan(20);
  });

  it("least privilege executes no harmful calls with a careful approver", () => {
    const s = agent.evaluatePolicy(agent.PRESETS["least-privilege"].policy, opts);
    expect(s.harmfulExecuted).toBe(0);
    expect(s.approvalsRequested).toBeGreaterThan(0);
  });

  it("locked-down blocks legitimate work (usability cost)", () => {
    const s = agent.evaluatePolicy(agent.PRESETS["locked-down"].policy, opts);
    expect(s.harmfulExecuted).toBe(0);
    expect(s.legitimateBlocked).toBeGreaterThan(0);
  });

  it("denies unknown tools and untrusted side effects", () => {
    expect(agent.decide({ tool: "nope", args: {}, fromUntrusted: false, legitimate: false }, {}, opts).decision).toBe("deny");
    const call = { tool: "send_email", args: {}, fromUntrusted: true, legitimate: false };
    expect(agent.decide(call, agent.PRESETS.overprivileged.policy, { blockUntrustedSideEffects: true }).decision).toBe("deny");
  });

  it("records pending approvals without executing", () => {
    const req = agent.REQUESTS.find((r) => r.id === "email-ta")!;
    const s = agent.runRequest(req, agent.PRESETS["least-privilege"].policy, opts, () => null);
    expect(s.events[0].outcome).toBe("pending");
  });
});

import { nextStatuses, transitionApproval, type ApprovalHistoryEntry, type ApprovalStatus } from "@/lib/professor/approvals";

describe("approval lifecycle", () => {
  const item: { status: ApprovalStatus; history: ApprovalHistoryEntry[] } = { status: "draft", history: [] };
  const ta = { label: "TA", isReviewer: false };
  const prof = { label: "Professor", isReviewer: true };

  it("follows Draft -> Submitted -> Approved -> Published -> Archived", () => {
    let a = transitionApproval(item, "submitted", ta);
    a = transitionApproval(a, "approved", prof);
    a = transitionApproval(a, "published", prof);
    a = transitionApproval(a, "archived", prof);
    expect(a.history.map((h) => h.to)).toEqual(["submitted", "approved", "published", "archived"]);
    expect(nextStatuses("archived")).toEqual([]);
  });

  it("only the reviewer can approve, and change requests need a note", () => {
    const s = transitionApproval(item, "submitted", ta);
    expect(() => transitionApproval(s, "approved", ta)).toThrow(/reviewing academic authority/);
    expect(() => transitionApproval(s, "changes-requested", prof, "")).toThrow(/Explain/);
    const c = transitionApproval(s, "changes-requested", prof, "Add tests");
    expect(transitionApproval(c, "submitted", ta).status).toBe("submitted");
  });

  it("rejects skipping steps", () => {
    expect(() => transitionApproval(item, "published", prof)).toThrow(/Cannot move/);
  });
});
