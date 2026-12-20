import { describe, expect, it } from "vitest";
import { appendEvent, MAX_AUDIT_EVENTS, type AuditEvent } from "@/lib/audit/store";
import { buildBackup, MAX_BACKUP_BYTES, parseBackup } from "@/lib/backup";
import { demoState, emptyState } from "@/lib/ta/seed";

const NOW = new Date("2026-11-04T15:00:00Z");

describe("backup", () => {
  it("round-trips a TA workspace", () => {
    const ta = demoState(NOW);
    const text = JSON.stringify(buildBackup({ ta }, NOW));
    const result = parseBackup(text);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup.ta.tasks).toHaveLength(ta.tasks.length);
      expect(result.backup.student).toBeUndefined();
    }
  });

  it("rejects invalid JSON, foreign files and tampered data", () => {
    expect(parseBackup("{nope").ok).toBe(false);
    expect(parseBackup(JSON.stringify({ hello: "world" })).ok).toBe(false);
    const b = buildBackup({ ta: emptyState() }, NOW);
    const tampered = { ...b, ta: { ...b.ta, settings: { ...b.ta.settings, weeklyAllocationHours: 999 } } };
    const r = parseBackup(JSON.stringify(tampered));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/weeklyAllocationHours/);
  });

  it("rejects oversized files before parsing", () => {
    const r = parseBackup("x".repeat(MAX_BACKUP_BYTES + 1));
    expect(r).toEqual({ ok: false, error: "File is larger than 2 MB." });
  });
});

describe("audit", () => {
  const ev = (i: number): AuditEvent => ({ id: `e${i}`, at: NOW.toISOString(), area: "settings", action: "x", detail: "" });

  it("prepends newest first and caps the log", () => {
    let events: AuditEvent[] = [];
    for (let i = 0; i < MAX_AUDIT_EVENTS + 5; i++) events = appendEvent(events, ev(i));
    expect(events).toHaveLength(MAX_AUDIT_EVENTS);
    expect(events[0].id).toBe(`e${MAX_AUDIT_EVENTS + 4}`);
  });
});
