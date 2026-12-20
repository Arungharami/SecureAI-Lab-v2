import { addDaysToKey, DEFAULT_TIMEZONE, localDateKey, weekKey, zonedTimeToUtc } from "@/lib/time";
import { defaultAllocation } from "./hours";
import {
  TA_STATE_VERSION,
  type ChecklistItem,
  type LabPrep,
  type TaState,
  type Task,
  type WorkCategoryId,
  type WorkSession,
} from "./schema";

/**
 * Synthetic demonstration data. No real tasks, communications, students or hours.
 * Generated relative to `now` so the demo always shows a plausible current week.
 */

export const ONBOARDING_ITEMS: { id: string; label: string }[] = [
  { id: "duties", label: "Confirm assigned duties" },
  { id: "syllabus", label: "Obtain the official syllabus" },
  { id: "canvas", label: "Confirm Canvas access" },
  { id: "office-hours", label: "Confirm office-hours expectations" },
  { id: "grading", label: "Confirm grading responsibilities" },
  { id: "assessment", label: "Confirm assessment support requirements" },
  { id: "ai-tools", label: "Confirm approved AI tools" },
  { id: "communication", label: "Confirm communication preferences" },
  { id: "reporting", label: "Confirm reporting frequency" },
  { id: "hours", label: "Confirm working-hours procedures" },
  { id: "materials", label: "Confirm approval requirements for supplementary materials" },
];

/** Every onboarding item starts as Pending. Nothing is pre-confirmed. */
export function initialOnboarding(): ChecklistItem[] {
  return ONBOARDING_ITEMS.map((i) => ({ ...i, status: "pending", note: "", updatedAt: null }));
}

const LAB_PREP_STEPS = [
  "Review learning objectives",
  "Run every exercise end to end",
  "Verify synthetic data only",
  "Check accessibility and instructions",
  "Submit for professor review",
];

export function initialLabPrep(): LabPrep[] {
  return [
    { labId: "secure-coding", title: "Lab 01: Secure Coding" },
    { labId: "prompt-injection", title: "Lab 02: Prompt Injection Defense" },
    { labId: "agent-security", title: "Lab 04: AI Agent Security" },
  ].map((l) => ({
    ...l,
    status: "not-started" as const,
    steps: LAB_PREP_STEPS.map((label, i) => ({ id: `s${i + 1}`, label, done: false })),
    notes: "",
  }));
}

export function emptyState(mode: TaState["mode"] = "personal"): TaState {
  return {
    version: TA_STATE_VERSION,
    mode,
    settings: { timeZone: DEFAULT_TIMEZONE, weeklyAllocationHours: 10, allocation: defaultAllocation() },
    tasks: [],
    sessions: [],
    timer: null,
    onboarding: initialOnboarding(),
    labPrep: initialLabPrep(),
    officeHours: [],
    supportTopics: [],
    reportDrafts: {},
  };
}

export function demoState(now = new Date()): TaState {
  const tz = DEFAULT_TIMEZONE;
  const today = localDateKey(now, tz);
  const monday = weekKey(now, tz);
  const iso = now.toISOString();
  const day = (offset: number) => addDaysToKey(today, offset);

  const t = (id: string, partial: Partial<Task> & Pick<Task, "title" | "category" | "priority" | "status">): Task => ({
    id,
    description: "",
    professorRef: "",
    dueDate: null,
    estimateMinutes: 60,
    evidence: "",
    blockers: "",
    requiresReview: false,
    recurrence: "none",
    createdAt: iso,
    updatedAt: iso,
    completedAt: partial.status === "completed" ? iso : null,
    ...partial,
  });

  const tasks: Task[] = [
    t("demo-t1", {
      title: "Prepare Lab 02 walkthrough notes",
      description: "Draft step-by-step notes for the prompt-injection lab using synthetic examples only.",
      category: "lab-prep",
      priority: "high",
      status: "in-progress",
      dueDate: day(2),
      estimateMinutes: 90,
      requiresReview: true,
      professorRef: "Demo instruction #1",
    }),
    t("demo-t2", {
      title: "Draft feedback templates for Assignment A (synthetic)",
      category: "grading",
      priority: "medium",
      status: "assigned",
      dueDate: day(4),
      estimateMinutes: 60,
      requiresReview: true,
    }),
    t("demo-t3", {
      title: "Office-hours FAQ: Python virtual environments",
      category: "office-hours",
      priority: "medium",
      status: "awaiting-review",
      dueDate: day(1),
      estimateMinutes: 45,
      evidence: "FAQ draft v1 in resources folder (synthetic).",
      requiresReview: true,
    }),
    t("demo-t4", {
      title: "Weekly report to professor",
      category: "reporting",
      priority: "high",
      status: "assigned",
      dueDate: day(4 - ((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7)),
      estimateMinutes: 45,
      recurrence: "weekly",
    }),
    t("demo-t5", {
      title: "Confirm lab environment requirements",
      category: "professor-comm",
      priority: "critical",
      status: "assigned",
      dueDate: day(0),
      estimateMinutes: 20,
      blockers: "Waiting for confirmation of which Python version students should use.",
    }),
    t("demo-t6", {
      title: "Curate OWASP LLM Top 10 reading list",
      category: "resources",
      priority: "low",
      status: "backlog",
      estimateMinutes: 60,
    }),
    t("demo-t7", {
      title: "Test Secure Coding lab exercises",
      category: "lab-prep",
      priority: "medium",
      status: "completed",
      estimateMinutes: 60,
      evidence: "All 4 scenarios pass the built-in checks.",
    }),
  ];

  // Synthetic sessions spread across the current and three previous weeks.
  const plan: [number, number, number, WorkCategoryId, string][] = [
    // [dayOffsetFromMonday, startHour, minutes, category, note]
    [0, 10, 90, "grading", "Rubric calibration (synthetic)"],
    [0, 14, 60, "lab-prep", "Lab 02 dry run"],
    [1, 13, 120, "office-hours", "Office hours"],
    [2, 9, 45, "professor-comm", "Weekly sync (demo)"],
    [2, 15, 75, "lab-prep", "Lab 01 testing"],
    [3, 11, 60, "resources", "Reading list"],
    [4, 10, 50, "reporting", "Weekly report draft"],
  ];
  const sessions: WorkSession[] = [];
  let n = 0;
  for (let w = 3; w >= 0; w--) {
    const weekMonday = addDaysToKey(monday, -7 * w);
    for (const [offset, hour, minutes, category, note] of plan) {
      const dateKey = addDaysToKey(weekMonday, offset);
      if (w === 0 && dateKey > today) continue;
      // Vary history so charts are not flat.
      const m = Math.max(15, minutes + ((w * 17 + offset * 11) % 40) - 20);
      const [y, mo, d] = dateKey.split("-").map(Number);
      const start = zonedTimeToUtc(y, mo, d, hour, 0, tz);
      const end = new Date(start.getTime() + m * 60000);
      if (end.getTime() > now.getTime()) continue;
      n++;
      sessions.push({
        id: `demo-s${n}`,
        start: start.toISOString(),
        end: end.toISOString(),
        minutes: m,
        category,
        kind: "ta",
        taskId: null,
        note,
        source: n % 3 === 0 ? "manual" : "timer",
        corrections: [],
        createdAt: end.toISOString(),
      });
    }
  }

  return {
    ...emptyState("demo"),
    tasks,
    sessions,
    officeHours: [
      { id: "oh1", weekday: 2, start: "13:00", end: "15:00", location: "To be confirmed with the professor" },
      { id: "oh2", weekday: 4, start: "11:00", end: "12:00", location: "Online (link to be confirmed)" },
    ],
    supportTopics: [
      { id: "st1", topic: "Python environment setup", count: 6, lastSeen: iso },
      { id: "st2", topic: "API key handling and .env files", count: 4, lastSeen: iso },
      { id: "st3", topic: "Prompt injection concepts", count: 3, lastSeen: iso },
      { id: "st4", topic: "Git and GitHub workflow", count: 2, lastSeen: iso },
    ],
  };
}
