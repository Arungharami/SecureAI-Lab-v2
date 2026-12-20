import { z } from "zod";

/**
 * Spring 2027 pre-semester readiness tracker.
 *
 * This is the TA's personal, browser-local record of what has been requested
 * and what has actually been confirmed. It carries no academic authority: an
 * item marked Confirmed here does not grant approval, and it must cite where
 * the confirmation came from. Every requirement starts Pending.
 */

export const READINESS_STATUSES = ["pending", "requested", "blocked", "confirmed"] as const;
export const READINESS_PRIORITIES = ["high", "medium", "low"] as const;

export const readinessStatusSchema = z.enum(READINESS_STATUSES);
export const readinessPrioritySchema = z.enum(READINESS_PRIORITIES);
export type ReadinessStatus = z.infer<typeof readinessStatusSchema>;
export type ReadinessPriority = z.infer<typeof readinessPrioritySchema>;

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const readinessItemSchema = z
  .object({
    id: z.string().min(1).max(40),
    status: readinessStatusSchema,
    priority: readinessPrioritySchema,
    followUp: dateKey.nullable(),
    /** Where a confirmation came from, e.g. "Email from professor, 2027-01-05". No message contents. */
    evidence: z.string().max(300),
    notes: z.string().max(1000),
    blocker: z.string().max(300),
    updatedAt: z.iso.datetime({ offset: true }).nullable(),
  })
  .refine((i) => i.status !== "confirmed" || i.evidence.trim().length > 0, {
    message: "A confirmed requirement needs an evidence reference.",
    path: ["evidence"],
  });
export type ReadinessItem = z.infer<typeof readinessItemSchema>;

export const readinessStateSchema = z.object({
  version: z.literal(1),
  items: z.array(readinessItemSchema).max(40),
});
export type ReadinessState = z.infer<typeof readinessStateSchema>;

export interface ReadinessRequirement {
  id: string;
  title: string;
  /** Who can actually confirm it. */
  source: string;
  /** What counts as evidence of confirmation. */
  evidenceNeeded: string;
  priority: ReadinessPriority;
}

export const READINESS_REQUIREMENTS: readonly ReadinessRequirement[] = [
  { id: "syllabus", title: "Official syllabus received", source: "Dr. Cardei", evidenceNeeded: "Syllabus version or date as published in Canvas", priority: "high" },
  { id: "canvas", title: "Canvas access confirmed", source: "Dr. Cardei / FAU", evidenceNeeded: "TA role visible in the Canvas course shell", priority: "high" },
  { id: "instructions", title: "Professor instructions received", source: "Dr. Cardei", evidenceNeeded: "Date and channel of the instructions (not their contents)", priority: "high" },
  { id: "responsibilities", title: "Assigned TA responsibilities confirmed", source: "Dr. Cardei / department", evidenceNeeded: "Written list of duties and its date", priority: "high" },
  { id: "office-hours", title: "Office-hours expectations confirmed", source: "Dr. Cardei", evidenceNeeded: "Agreed times, location or format", priority: "medium" },
  { id: "grading", title: "Grading responsibilities confirmed", source: "Dr. Cardei", evidenceNeeded: "Scope of grading support; grades stay in Canvas", priority: "medium" },
  { id: "labs", title: "Laboratory requirements confirmed", source: "Dr. Cardei", evidenceNeeded: "Which labs, tools and environments are approved", priority: "medium" },
  { id: "ai-policy", title: "Approved AI-use policy confirmed", source: "Dr. Cardei / FAU policy", evidenceNeeded: "Policy text location in the syllabus or Canvas", priority: "medium" },
  { id: "reporting", title: "Reporting expectations confirmed", source: "Dr. Cardei", evidenceNeeded: "Cadence and format of TA reports", priority: "low" },
  { id: "demo-approval", title: "Platform demonstration approval received", source: "Dr. Cardei", evidenceNeeded: "Explicit approval and its scope (demo only, or use with students)", priority: "low" },
];

export function defaultReadinessState(): ReadinessState {
  return {
    version: 1,
    items: READINESS_REQUIREMENTS.map((r) => ({
      id: r.id,
      status: "pending" as const,
      priority: r.priority,
      followUp: null,
      evidence: "",
      notes: "",
      blocker: "",
      updatedAt: null,
    })),
  };
}

/**
 * Restore any requirement missing from saved state (e.g. after an update adds
 * one) and drop ids that are no longer defined. Order follows the definitions.
 */
export function normalizeReadiness(state: ReadinessState): ReadinessState {
  const byId = new Map(state.items.map((i) => [i.id, i]));
  const defaults = defaultReadinessState().items;
  return { version: 1, items: defaults.map((d) => byId.get(d.id) ?? d) };
}

export type ItemPatch = Partial<Omit<ReadinessItem, "id" | "updatedAt">>;

export type UpdateResult = { ok: true; state: ReadinessState } | { ok: false; error: string };

/** Apply a patch to one requirement, enforcing that Confirmed always has evidence. */
export function updateReadinessItem(state: ReadinessState, id: string, patch: ItemPatch, now: Date): UpdateResult {
  const current = state.items.find((i) => i.id === id);
  if (!current) return { ok: false, error: "Unknown requirement." };
  const next = { ...current, ...patch, updatedAt: now.toISOString() };
  const parsed = readinessItemSchema.safeParse(next);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update." };
  return { ok: true, state: { ...state, items: state.items.map((i) => (i.id === id ? parsed.data : i)) } };
}

export interface ReadinessSummary {
  total: number;
  confirmed: number;
  requested: number;
  blocked: number;
  pending: number;
  /** Whole-number percentage of requirements confirmed. */
  completion: number;
  /** Open items whose follow-up date is today or earlier. */
  followUpsDue: ReadinessItem[];
  /** Blocked items, plus open items with a recorded blocker. */
  blockers: ReadinessItem[];
}

const PRIORITY_RANK: Record<ReadinessPriority, number> = { high: 0, medium: 1, low: 2 };

export function summarizeReadiness(state: ReadinessState, today: string | null): ReadinessSummary {
  const count = (s: ReadinessStatus) => state.items.filter((i) => i.status === s).length;
  const open = state.items.filter((i) => i.status !== "confirmed");
  const byPriority = (a: ReadinessItem, b: ReadinessItem) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  const total = state.items.length;
  const confirmed = count("confirmed");
  return {
    total,
    confirmed,
    requested: count("requested"),
    blocked: count("blocked"),
    pending: count("pending"),
    completion: total === 0 ? 0 : Math.round((confirmed / total) * 100),
    followUpsDue: today ? open.filter((i) => i.followUp !== null && i.followUp <= today).sort(byPriority) : [],
    blockers: open.filter((i) => i.status === "blocked" || i.blocker.trim().length > 0).sort(byPriority),
  };
}

export function requirementFor(id: string): ReadinessRequirement | undefined {
  return READINESS_REQUIREMENTS.find((r) => r.id === id);
}

export const STATUS_LABEL: Record<ReadinessStatus, string> = {
  pending: "Pending",
  requested: "Requested",
  blocked: "Blocked",
  confirmed: "Confirmed",
};
