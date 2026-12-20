import { z } from "zod";

/**
 * Teaching Assistant Operating System domain schemas.
 *
 * Everything persisted by the TA workspace is validated against these schemas
 * on load and on every write. Invalid data is rejected, never silently coerced.
 *
 * Privacy rule enforced by design: there are no fields for student names,
 * student IDs, submissions, scores or grades.
 */

export const WORK_CATEGORIES = [
  { id: "grading", label: "Grading and feedback", defaultHours: 3 },
  { id: "office-hours", label: "Office hours and student support", defaultHours: 2 },
  { id: "lab-prep", label: "Laboratory preparation", defaultHours: 2 },
  { id: "professor-comm", label: "Professor communication", defaultHours: 1 },
  { id: "resources", label: "Educational resources", defaultHours: 1 },
  { id: "reporting", label: "Documentation and reporting", defaultHours: 1 },
] as const;

export type WorkCategoryId = (typeof WORK_CATEGORIES)[number]["id"];
export const WORK_CATEGORY_IDS = WORK_CATEGORIES.map((c) => c.id) as [WorkCategoryId, ...WorkCategoryId[]];
export const workCategorySchema = z.enum(WORK_CATEGORY_IDS);

/**
 * Independent development time for this prototype is tracked separately and is
 * never counted towards assigned TA hours unless the professor authorizes it.
 */
export const workKindSchema = z.enum(["ta", "development"]);
export type WorkKind = z.infer<typeof workKindSchema>;

export const TASK_STATUSES = ["backlog", "assigned", "in-progress", "awaiting-review", "completed"] as const;
export const taskStatusSchema = z.enum(TASK_STATUSES);
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: "Backlog",
  assigned: "Assigned",
  "in-progress": "In progress",
  "awaiting-review": "Awaiting review",
  completed: "Completed",
};

export const taskPrioritySchema = z.enum(["low", "medium", "high", "critical"]);
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

const isoInstant = z.iso.datetime({ offset: true });
const shortText = (max: number) => z.string().trim().max(max);

export const taskSchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText(160).min(3, "Title must be at least 3 characters"),
  description: shortText(4000).default(""),
  /** Reference to the professor's instruction (e.g. "Email 2027-01-10" or "Meeting notes #3"). Never the email body. */
  professorRef: shortText(160).default(""),
  priority: taskPrioritySchema,
  category: workCategorySchema,
  status: taskStatusSchema,
  /** Due date as local YYYY-MM-DD in the workspace timezone. */
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  estimateMinutes: z.number().int().min(0).max(60 * 40).default(0),
  evidence: shortText(2000).default(""),
  blockers: shortText(2000).default(""),
  requiresReview: z.boolean().default(false),
  recurrence: z.enum(["none", "weekly"]).default("none"),
  createdAt: isoInstant,
  updatedAt: isoInstant,
  completedAt: isoInstant.nullable().default(null),
});
export type Task = z.infer<typeof taskSchema>;

export const taskInputSchema = taskSchema.pick({
  title: true,
  description: true,
  professorRef: true,
  priority: true,
  category: true,
  status: true,
  dueDate: true,
  estimateMinutes: true,
  evidence: true,
  blockers: true,
  requiresReview: true,
  recurrence: true,
});
export type TaskInput = z.input<typeof taskInputSchema>;

export const correctionSchema = z.object({
  at: isoInstant,
  reason: shortText(500).min(3),
  previous: z.object({
    start: isoInstant,
    end: isoInstant,
    category: workCategorySchema,
    kind: workKindSchema,
    note: z.string(),
  }),
});
export type Correction = z.infer<typeof correctionSchema>;

export const workSessionSchema = z
  .object({
    id: z.string().min(1).max(64),
    start: isoInstant,
    end: isoInstant,
    /** Active minutes. For timer sessions this excludes paused time, so it can be less than end - start. */
    minutes: z.number().min(0).max(24 * 60),
    category: workCategorySchema,
    kind: workKindSchema.default("ta"),
    taskId: z.string().max(64).nullable().default(null),
    note: shortText(1000).default(""),
    source: z.enum(["timer", "manual"]),
    corrections: z.array(correctionSchema).default([]),
    createdAt: isoInstant,
  })
  .refine((s) => new Date(s.end).getTime() > new Date(s.start).getTime(), {
    message: "End must be after start",
    path: ["end"],
  });
export type WorkSession = z.infer<typeof workSessionSchema>;

export const activeTimerSchema = z.object({
  startedAt: isoInstant,
  /** Instant the current running segment began (null while paused). */
  runningSince: isoInstant.nullable(),
  /** Active milliseconds accumulated in previous segments. */
  accumulatedMs: z.number().min(0),
  category: workCategorySchema,
  kind: workKindSchema,
  taskId: z.string().max(64).nullable(),
  note: shortText(1000),
});
export type ActiveTimer = z.infer<typeof activeTimerSchema>;

export const allocationSchema = z.record(workCategorySchema, z.number().min(0).max(40));
export type Allocation = z.infer<typeof allocationSchema>;

export const checklistStatusSchema = z.enum(["pending", "confirmed", "not-applicable"]);
export type ChecklistStatus = z.infer<typeof checklistStatusSchema>;

export const checklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  status: checklistStatusSchema,
  note: shortText(500).default(""),
  updatedAt: isoInstant.nullable().default(null),
});
export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const labPrepStatusSchema = z.enum(["not-started", "drafting", "testing", "ready-for-review", "approved"]);
export type LabPrepStatus = z.infer<typeof labPrepStatusSchema>;

export const labPrepSchema = z.object({
  labId: z.string(),
  title: z.string(),
  status: labPrepStatusSchema,
  steps: z.array(z.object({ id: z.string(), label: z.string(), done: z.boolean() })),
  notes: shortText(1000).default(""),
});
export type LabPrep = z.infer<typeof labPrepSchema>;

export const officeHourSlotSchema = z.object({
  id: z.string(),
  weekday: z.number().int().min(1).max(7),
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
  location: shortText(120),
});
export type OfficeHourSlot = z.infer<typeof officeHourSlotSchema>;

/** Anonymous aggregate: topic and count only. No student identifiers. */
export const supportTopicSchema = z.object({
  id: z.string(),
  topic: shortText(120).min(2),
  count: z.number().int().min(0),
  lastSeen: isoInstant.nullable(),
});
export type SupportTopic = z.infer<typeof supportTopicSchema>;

export const settingsSchema = z.object({
  timeZone: z.string().default("America/New_York"),
  weeklyAllocationHours: z.number().min(1).max(40).default(10),
  allocation: allocationSchema,
});
export type TaSettings = z.infer<typeof settingsSchema>;

export const TA_STATE_VERSION = 1;

export const taStateSchema = z.object({
  version: z.literal(TA_STATE_VERSION),
  /** "demo" = synthetic seed data; "personal" = user started a clean workspace in this browser. */
  mode: z.enum(["demo", "personal"]),
  settings: settingsSchema,
  tasks: z.array(taskSchema),
  sessions: z.array(workSessionSchema),
  timer: activeTimerSchema.nullable(),
  onboarding: z.array(checklistItemSchema),
  labPrep: z.array(labPrepSchema),
  officeHours: z.array(officeHourSlotSchema),
  supportTopics: z.array(supportTopicSchema),
  reportDrafts: z.record(z.string(), z.object({ markdown: z.string().max(50_000), reviewed: z.boolean(), updatedAt: isoInstant })),
});
export type TaState = z.infer<typeof taStateSchema>;
