import { describe, expect, it } from "vitest";
import {
  conflictsForCandidate,
  correctSession,
  createManualSession,
  csvField,
  defaultAllocation,
  allocationTotal,
  findConflicts,
  pauseTimer,
  resumeTimer,
  sessionsToCsv,
  startTimer,
  stopTimer,
  summarize,
  timerElapsedMs,
  validateInterval,
  warningLevel,
  weeklyTotals,
} from "@/lib/ta/hours";
import type { WorkSession } from "@/lib/ta/schema";

const T0 = new Date("2027-01-12T15:00:00.000Z"); // Tue 10:00 EST

function session(id: string, start: string, minutes: number, extra: Partial<WorkSession> = {}): WorkSession {
  const s = new Date(start);
  return {
    id,
    start: s.toISOString(),
    end: new Date(s.getTime() + minutes * 60000).toISOString(),
    minutes,
    category: "grading",
    kind: "ta",
    taskId: null,
    note: "",
    source: "manual",
    corrections: [],
    createdAt: s.toISOString(),
    ...extra,
  };
}

describe("allocation", () => {
  it("default allocation totals 10 hours across six categories", () => {
    const a = defaultAllocation();
    expect(allocationTotal(a)).toBe(10);
    expect(a.grading).toBe(3);
    expect(a["office-hours"]).toBe(2);
    expect(a["lab-prep"]).toBe(2);
  });
});

describe("weekly summary and warnings", () => {
  it.each([
    [0.5, "none"],
    [0.8, "80"],
    [0.85, "80"],
    [0.9, "90"],
    [1, "100"],
    [1.01, "over"],
  ])("ratio %s -> warning %s", (ratio, level) => {
    expect(warningLevel(ratio)).toBe(level);
  });

  it("counts only TA time against the allocation and keeps development time separate", () => {
    const sessions = [
      session("a", "2027-01-11T15:00:00Z", 300),
      session("b", "2027-01-12T15:00:00Z", 240, { category: "lab-prep" }),
      session("c", "2027-01-13T15:00:00Z", 120, { kind: "development" }),
    ];
    const s = summarize(sessions, defaultAllocation(), 10);
    expect(s.taMinutes).toBe(540);
    expect(s.developmentMinutes).toBe(120);
    expect(s.remainingMinutes).toBe(60);
    expect(s.warning).toBe("90");
    expect(s.byCategory.find((c) => c.category === "grading")?.actualMinutes).toBe(300);
  });

  it("preserves and flags excess hours instead of discarding them", () => {
    const s = summarize([session("a", "2027-01-11T15:00:00Z", 690)], defaultAllocation(), 10);
    expect(s.taMinutes).toBe(690);
    expect(s.excessMinutes).toBe(90);
    expect(s.remainingMinutes).toBe(0);
    expect(s.warning).toBe("over");
  });

  it("honors a configurable weekly allocation", () => {
    const s = summarize([session("a", "2027-01-11T15:00:00Z", 240)], defaultAllocation(), 5);
    expect(s.ratio).toBeCloseTo(0.8);
    expect(s.warning).toBe("80");
  });

  it("groups weekly totals by Eastern week", () => {
    const totals = weeklyTotals([
      session("a", "2027-01-18T04:30:00Z", 30), // Sunday night EST -> week of Jan 11
      session("b", "2027-01-18T15:00:00Z", 60), // Monday -> week of Jan 18
    ]);
    expect(totals).toEqual([
      { week: "2027-01-18", taMinutes: 60, developmentMinutes: 0 },
      { week: "2027-01-11", taMinutes: 30, developmentMinutes: 0 },
    ]);
  });
});

describe("conflict detection", () => {
  it("detects duplicates and overlaps, ignores adjacent sessions", () => {
    const sessions = [
      session("a", "2027-01-12T15:00:00Z", 60),
      session("b", "2027-01-12T15:00:00Z", 60),
      session("c", "2027-01-12T15:30:00Z", 60),
      session("d", "2027-01-12T17:00:00Z", 30),
    ];
    const conflicts = findConflicts(sessions);
    expect(conflicts).toContainEqual({ type: "duplicate", a: "a", b: "b", overlapMinutes: 60 });
    expect(conflicts.filter((c) => c.type === "overlap")).toHaveLength(2);
    expect(conflicts.some((c) => c.a === "d" || c.b === "d")).toBe(false);
  });

  it("checks a candidate entry against existing sessions", () => {
    const existing = [session("a", "2027-01-12T15:00:00Z", 60)];
    const c = conflictsForCandidate({ start: "2027-01-12T15:45:00Z", end: "2027-01-12T16:30:00Z" }, existing);
    expect(c).toHaveLength(1);
    expect(c[0].overlapMinutes).toBe(15);
    expect(conflictsForCandidate(existing[0], existing, "a")).toHaveLength(0);
  });
});

describe("timer", () => {
  it("excludes paused time from active minutes", () => {
    let timer = startTimer(T0, { category: "lab-prep" });
    timer = pauseTimer(timer, new Date(T0.getTime() + 20 * 60000));
    expect(timerElapsedMs(timer, new Date(T0.getTime() + 60 * 60000))).toBe(20 * 60000);
    timer = resumeTimer(timer, new Date(T0.getTime() + 40 * 60000));
    const s = stopTimer(timer, new Date(T0.getTime() + 70 * 60000), "x");
    expect(s?.minutes).toBe(50);
    expect(s?.source).toBe("timer");
    expect(s?.category).toBe("lab-prep");
  });

  it("pause and resume are idempotent", () => {
    const t = startTimer(T0, { category: "grading" });
    const p = pauseTimer(t, new Date(T0.getTime() + 60000));
    expect(pauseTimer(p, new Date(T0.getTime() + 120000))).toBe(p);
    expect(resumeTimer(t, new Date())).toBe(t);
  });

  it("discards runs shorter than one minute", () => {
    const t = startTimer(T0, { category: "grading" });
    expect(stopTimer(t, new Date(T0.getTime() + 20_000), "x")).toBeNull();
  });
});

describe("manual entries and corrections", () => {
  const now = new Date("2027-01-20T00:00:00Z");

  it("validates intervals", () => {
    expect(validateInterval(T0, T0, now)).toMatch(/after start/);
    expect(validateInterval(T0, new Date(T0.getTime() + 13 * 3600000), now)).toMatch(/12 hours/);
    expect(validateInterval(new Date("2027-02-01T00:00:00Z"), new Date("2027-02-01T01:00:00Z"), now)).toMatch(/future/);
    expect(validateInterval(T0, new Date(T0.getTime() + 3600000), now)).toBeNull();
  });

  it("creates manual sessions with computed minutes", () => {
    const s = createManualSession(
      { start: T0, end: new Date(T0.getTime() + 95 * 60000), category: "resources", kind: "ta", taskId: null, note: "n" },
      "m1",
      now,
    );
    expect(s.minutes).toBe(95);
    expect(s.source).toBe("manual");
  });

  it("requires a reason and keeps history for corrections", () => {
    const s = session("a", T0.toISOString(), 60);
    const update = { start: T0, end: new Date(T0.getTime() + 90 * 60000), category: "grading" as const, kind: "ta" as const, note: "fixed" };
    expect(() => correctSession(s, update, "", now)).toThrow(/reason/);
    const c = correctSession(s, update, "Forgot to stop timer", now);
    expect(c.minutes).toBe(90);
    expect(c.corrections).toHaveLength(1);
    expect(c.corrections[0].previous.end).toBe(s.end);
    const c2 = correctSession(c, { ...update, end: new Date(T0.getTime() + 80 * 60000) }, "Second fix", now);
    expect(c2.corrections).toHaveLength(2);
  });
});

describe("CSV export", () => {
  it("escapes fields and neutralizes formula injection", () => {
    expect(csvField('a,"b"')).toBe('"a,""b"""');
    expect(csvField("=HYPERLINK(\"x\")")).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvField("@cmd")).toBe("'@cmd");
  });

  it("produces one row per session with a header", () => {
    const csv = sessionsToCsv([session("a", "2027-01-12T15:00:00Z", 90, { taskId: "t1" })], { t1: "Grade lab" });
    const lines = csv.trim().split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("active_minutes");
    expect(lines[1]).toContain("2027-01-11");
    expect(lines[1]).toContain("1.50");
    expect(lines[1]).toContain("Grade lab");
  });
});
