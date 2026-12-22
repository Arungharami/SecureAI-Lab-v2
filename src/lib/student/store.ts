"use client";

import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

/**
 * Student learning progress, stored only in this browser.
 * Contains quiz answers and lab/milestone progress; no identity of any kind.
 */
const iso = z.iso.datetime({ offset: true });

export const studentStateSchema = z.object({
  version: z.literal(1),
  pathway: z.enum(["undergraduate", "graduate"]),
  quiz: z.record(z.string(), z.object({ choice: z.number().int().min(0), correct: z.boolean(), at: iso })),
  labs: z.record(z.string(), z.object({ completedAt: iso.nullable(), lastRunAt: iso })),
  review: z.record(z.string(), z.object({ streak: z.number().int().min(0).max(5), due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).optional(),
  weeklyMilestones: z.record(z.string(), z.boolean()).optional(),
  milestones: z.array(
    z.object({
      id: z.string(),
      title: z.string().min(1).max(160),
      due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      done: z.boolean(),
      notes: z.string().max(2000),
    }),
  ),
});
export type StudentState = z.infer<typeof studentStateSchema>;

export const DEFAULT_MILESTONES = [
  "Project proposal and problem statement",
  "Architecture and threat model",
  "Implementation plan",
  "Testing methodology and evaluation metrics",
  "Final report",
  "Presentation",
].map((title, i) => ({ id: `ms-${i + 1}`, title, due: null, done: false, notes: "" }));

export const studentStore = createLocalStore("secureai.student.v1", studentStateSchema, () => ({
  version: 1 as const,
  pathway: "undergraduate" as const,
  quiz: {},
  labs: {},
  milestones: DEFAULT_MILESTONES,
}));

export function useStudentState() {
  return useLocalStore(studentStore);
}

export function recordLabRun(labId: string, completed: boolean) {
  const now = new Date().toISOString();
  studentStore.set((s) => ({
    ...s,
    labs: { ...s.labs, [labId]: { lastRunAt: now, completedAt: completed ? (s.labs[labId]?.completedAt ?? now) : (s.labs[labId]?.completedAt ?? null) } },
  }));
}
