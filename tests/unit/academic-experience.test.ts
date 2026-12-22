import { describe, expect, it } from "vitest";
import { MODULES } from "@/content/curriculum";
import { COURSE } from "@/content/course-identity";
import { STUDY_RESOURCES } from "@/content/study-resources";
import { LAB_REVIEWS } from "@/content/lab-reviews";
import { nextReview } from "@/lib/student/review";
import { suggestWorkload } from "@/lib/ta/workload";
import { createTask } from "@/lib/ta/tasks";

describe("academic experience", () => {
  it("keeps all 16 modules covered by study resources", () => {
    expect(STUDY_RESOURCES).toHaveLength(MODULES.length);
    expect(MODULES.every(m => m.concepts.length > 0)).toBe(true);
    expect(COURSE.codes).toBe("CAI 4742 / COT 5930");
  });
  it("schedules spaced recall and resets forgotten terms", () => {
    const now = new Date("2027-01-11T00:00:00Z");
    const first = nextReview(undefined, true, now);
    expect(first).toEqual({ streak: 1, due: "2027-01-12" });
    expect(nextReview(first, true, now)).toEqual({ streak: 2, due: "2027-01-14" });
    expect(nextReview(first, false, now)).toEqual({ streak: 0, due: "2027-01-12" });
    expect(nextReview({ streak: 5, due: "2027-01-01" }, true, now).streak).toBe(5);
  });
  it("suggests only assigned work within the remaining minutes", () => {
    const task = (id: string, estimateMinutes: number, blockers = "") => createTask({ title: "Task " + id, priority: "high", category: "lab-prep", status: "assigned", estimateMinutes, blockers }, id);
    const result = suggestWorkload([task("one", 45), task("two", 90), task("three", 15, "Waiting for decision"), task("four", 15)], 60);
    expect(result.selected.map(t => t.id)).toEqual(["one", "four"]);
    expect(result.deferred).toHaveLength(2);
    expect(result.remainingMinutes).toBe(0);
  });
  it("does not propose extra work when the allocation is exhausted", () => {
    expect(suggestWorkload([], -20).remainingMinutes).toBe(0);
  });
  it("covers the seven planned lab concepts without claiming measurements", () => {
    expect(Object.keys(LAB_REVIEWS)).toHaveLength(7);
    expect(Object.values(LAB_REVIEWS).every(r => r.stages.length === 4 && r.measure.length > 0)).toBe(true);
  });
});
