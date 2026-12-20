import { describe, expect, it } from "vitest";
import { buildWeeklyReport, reportToMarkdown, semesterWeekNumber } from "@/lib/ta/report";
import { taStateSchema } from "@/lib/ta/schema";
import { demoState, emptyState } from "@/lib/ta/seed";
import {
  allowedTransitions,
  canTransition,
  createTask,
  dueState,
  filterTasks,
  nextRecurrence,
  sortTasks,
  transitionTask,
} from "@/lib/ta/tasks";
import { weekKey } from "@/lib/time";

const NOW = new Date("2027-01-13T17:00:00.000Z"); // Wed noon EST

function task(overrides = {}) {
  return createTask(
    { title: "Prepare lab", priority: "medium", category: "lab-prep", status: "in-progress", ...overrides },
    "t1",
    NOW,
  );
}

describe("task lifecycle", () => {
  it("moves one step at a time", () => {
    const t = task({ status: "backlog" });
    expect(allowedTransitions(t)).toEqual(["assigned"]);
    expect(canTransition(t, "completed").ok).toBe(false);
  });

  it("allows direct completion only when review is not required", () => {
    expect(allowedTransitions(task())).toContain("completed");
    expect(allowedTransitions(task({ requiresReview: true }))).not.toContain("completed");
  });

  it("requires evidence to complete a reviewed task", () => {
    const t = task({ status: "awaiting-review", requiresReview: true });
    expect(canTransition(t, "completed")).toMatchObject({ ok: false });
    const withEvidence = { ...t, evidence: "Link to reviewed notes" };
    const done = transitionTask(withEvidence, "completed", NOW);
    expect(done.status).toBe("completed");
    expect(done.completedAt).toBe(NOW.toISOString());
  });

  it("clears completedAt when reopened", () => {
    const done = transitionTask(task(), "completed", NOW);
    expect(transitionTask(done, "awaiting-review", NOW).completedAt).toBeNull();
  });

  it("rejects invalid input", () => {
    expect(() => createTask({ title: "x", priority: "medium", category: "lab-prep", status: "backlog" }, "id")).toThrow();
  });

  it("creates the next weekly recurrence due seven days later", () => {
    const done = transitionTask(task({ recurrence: "weekly", dueDate: "2027-01-15" }), "completed", NOW);
    const next = nextRecurrence(done, "t2", NOW);
    expect(next?.dueDate).toBe("2027-01-22");
    expect(next?.status).toBe("assigned");
    expect(nextRecurrence(task(), "t3")).toBeNull();
  });
});

describe("task queries", () => {
  const tasks = [
    task({ title: "Grade quiz", category: "grading", dueDate: "2027-01-20" }),
    { ...task({ title: "Write FAQ", category: "office-hours", dueDate: "2027-01-12" }), id: "t2" },
    { ...task({ title: "Old", status: "completed" }), id: "t3" },
    { ...task({ title: "Someday", priority: "critical" }), id: "t4" },
  ];

  it("filters by text, status and category", () => {
    expect(filterTasks(tasks, { query: "faq" })).toHaveLength(1);
    expect(filterTasks(tasks, { status: "open" })).toHaveLength(3);
    expect(filterTasks(tasks, { category: "grading" })).toHaveLength(1);
  });

  it("sorts open tasks by due date with completed last", () => {
    expect(sortTasks(tasks).map((t) => t.title)).toEqual(["Write FAQ", "Grade quiz", "Someday", "Old"]);
  });

  it("computes due state in Eastern time", () => {
    expect(dueState({ dueDate: "2027-01-12", status: "assigned" }, NOW)).toBe("overdue");
    expect(dueState({ dueDate: "2027-01-13", status: "assigned" }, NOW)).toBe("today");
    expect(dueState({ dueDate: "2027-01-15", status: "assigned" }, NOW)).toBe("soon");
    expect(dueState({ dueDate: "2027-01-30", status: "assigned" }, NOW)).toBe("later");
    expect(dueState({ dueDate: "2027-01-01", status: "completed" }, NOW)).toBe("done");
  });
});

describe("seed data", () => {
  it("demo and empty states pass schema validation", () => {
    expect(taStateSchema.safeParse(demoState(NOW)).success).toBe(true);
    expect(taStateSchema.safeParse(emptyState()).success).toBe(true);
  });

  it("initializes every onboarding item as pending", () => {
    const s = demoState(NOW);
    expect(s.onboarding).toHaveLength(11);
    expect(s.onboarding.every((i) => i.status === "pending")).toBe(true);
  });

  it("never seeds sessions in the future", () => {
    expect(demoState(NOW).sessions.every((s) => new Date(s.end) <= NOW)).toBe(true);
  });
});

describe("weekly report", () => {
  it("summarizes the selected week and lists decisions and blockers", () => {
    const state = demoState(NOW);
    const r = buildWeeklyReport(state, weekKey(NOW));
    expect(r.summary.sessionCount).toBeGreaterThan(0);
    expect(r.blocked.map((t) => t.id)).toContain("demo-t5");
    const md = reportToMarkdown(r, "TA");
    expect(md).toContain("## 1. Hours summary");
    expect(md).toContain("## 7. Decisions requested from the professor");
    expect(md).toContain("Not an official payroll");
    expect(md).toContain("| Grading and feedback |");
  });

  it("does not invent a week number when no semester start is configured", () => {
    expect(semesterWeekNumber("2027-01-18", null)).toBeNull();
    expect(semesterWeekNumber("2027-01-18", "2027-01-11")).toBe(2);
    expect(semesterWeekNumber("2027-01-04", "2027-01-11")).toBeNull();
  });

  it("escapes table-breaking characters in task titles", () => {
    const state = emptyState();
    state.tasks.push({ ...task({ title: "A | B\ninjected", status: "assigned" }) });
    const md = reportToMarkdown(buildWeeklyReport(state, weekKey(NOW)));
    expect(md).toContain("A \\| B injected");
  });
});
