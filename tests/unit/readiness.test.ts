import { describe, expect, it } from "vitest";
import { buildBackup, parseBackup } from "@/lib/backup";
import {
  defaultReadinessState,
  normalizeReadiness,
  READINESS_REQUIREMENTS,
  readinessStateSchema,
  summarizeReadiness,
  updateReadinessItem,
  type ReadinessState,
} from "@/lib/ta/readiness";
import { emptyState } from "@/lib/ta/seed";

const NOW = new Date("2026-12-13T15:00:00Z");

function apply(state: ReadinessState, id: string, patch: Parameters<typeof updateReadinessItem>[2]) {
  const r = updateReadinessItem(state, id, patch, NOW);
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

describe("readiness tracker", () => {
  it("starts with all ten required items pending and nothing confirmed", () => {
    const s = defaultReadinessState();
    expect(s.items).toHaveLength(10);
    expect(READINESS_REQUIREMENTS.map((r) => r.id)).toEqual(s.items.map((i) => i.id));
    expect(s.items.every((i) => i.status === "pending" && i.evidence === "")).toBe(true);
    const sum = summarizeReadiness(s, "2026-12-13");
    expect(sum).toMatchObject({ total: 10, confirmed: 0, pending: 10, completion: 0 });
    expect(sum.blockers).toHaveLength(0);
    expect(sum.followUpsDue).toHaveLength(0);
  });

  it("refuses Confirmed without an evidence reference", () => {
    const r = updateReadinessItem(defaultReadinessState(), "syllabus", { status: "confirmed" }, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/evidence/i);
    const blank = updateReadinessItem(defaultReadinessState(), "syllabus", { status: "confirmed", evidence: "   " }, NOW);
    expect(blank.ok).toBe(false);
  });

  it("confirms with evidence, stamps the update and computes completion", () => {
    let s = apply(defaultReadinessState(), "syllabus", { evidence: "Canvas syllabus, 2027-01-05" });
    s = apply(s, "syllabus", { status: "confirmed" });
    const item = s.items.find((i) => i.id === "syllabus")!;
    expect(item.status).toBe("confirmed");
    expect(item.updatedAt).toBe(NOW.toISOString());
    expect(summarizeReadiness(s, null).completion).toBe(10);
  });

  it("will not clear evidence from a confirmed item", () => {
    const s = apply(defaultReadinessState(), "canvas", { status: "confirmed", evidence: "TA role visible" });
    expect(updateReadinessItem(s, "canvas", { evidence: "" }, NOW).ok).toBe(false);
  });

  it("lists due follow-ups and blockers by priority, excluding confirmed items", () => {
    let s = defaultReadinessState();
    s = apply(s, "reporting", { followUp: "2026-12-10" }); // low
    s = apply(s, "syllabus", { followUp: "2026-12-13" }); // high, due today
    s = apply(s, "labs", { followUp: "2026-12-20" }); // future
    s = apply(s, "grading", { status: "blocked" });
    s = apply(s, "office-hours", { blocker: "Waiting for room assignment" });
    s = apply(s, "canvas", { status: "confirmed", evidence: "x", followUp: "2026-12-01", blocker: "old" });
    const sum = summarizeReadiness(s, "2026-12-13");
    expect(sum.followUpsDue.map((i) => i.id)).toEqual(["syllabus", "reporting"]);
    expect(sum.blockers.map((i) => i.id).sort()).toEqual(["grading", "office-hours"]);
    expect(sum.blocked).toBe(1);
    expect(summarizeReadiness(s, null).followUpsDue).toHaveLength(0);
  });

  it("rejects malformed input and unknown items", () => {
    expect(updateReadinessItem(defaultReadinessState(), "nope", { notes: "x" }, NOW).ok).toBe(false);
    expect(updateReadinessItem(defaultReadinessState(), "labs", { followUp: "13/12/2026" }, NOW).ok).toBe(false);
    expect(updateReadinessItem(defaultReadinessState(), "labs", { notes: "x".repeat(1001) }, NOW).ok).toBe(false);
    const tampered = { version: 1, items: [{ ...defaultReadinessState().items[0], status: "confirmed", evidence: "" }] };
    expect(readinessStateSchema.safeParse(tampered).success).toBe(false);
  });

  it("normalizes saved state to the defined requirements", () => {
    const base = defaultReadinessState();
    const partial: ReadinessState = { version: 1, items: [{ ...base.items[3], notes: "kept" }, { ...base.items[0], id: "removed-item" }] };
    const n = normalizeReadiness(partial);
    expect(n.items.map((i) => i.id)).toEqual(base.items.map((i) => i.id));
    expect(n.items[3].notes).toBe("kept");
  });

  it("round-trips through a validated backup", () => {
    const readiness = apply(defaultReadinessState(), "labs", { notes: "Rehearse secure coding lab" });
    const parsed = parseBackup(JSON.stringify(buildBackup({ ta: emptyState(), readiness }, NOW)));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.backup.readiness?.items.find((i) => i.id === "labs")?.notes).toBe("Rehearse secure coding lab");
  });
});
