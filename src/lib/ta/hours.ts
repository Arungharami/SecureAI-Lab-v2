import { DEFAULT_TIMEZONE, monthKey, weekKey } from "@/lib/time";
import {
  WORK_CATEGORIES,
  type ActiveTimer,
  type Allocation,
  type WorkCategoryId,
  type WorkKind,
  type WorkSession,
} from "./schema";

/**
 * Working-hours calculations for the TA tracker.
 *
 * A session is attributed to the week (and month) in which it starts, in the
 * workspace timezone. Only `kind === "ta"` sessions count towards the TA
 * allocation; independent development time is reported separately.
 */

export const WARNING_THRESHOLDS = [0.8, 0.9, 1] as const;
export type WarningLevel = "none" | "80" | "90" | "100" | "over";

export function defaultAllocation(): Allocation {
  return Object.fromEntries(WORK_CATEGORIES.map((c) => [c.id, c.defaultHours])) as Allocation;
}

export function allocationTotal(allocation: Allocation): number {
  return Object.values(allocation).reduce((a, b) => a + (b ?? 0), 0);
}

export function sessionsInWeek(sessions: WorkSession[], key: string, timeZone = DEFAULT_TIMEZONE): WorkSession[] {
  return sessions.filter((s) => weekKey(s.start, timeZone) === key);
}

export function sessionsInMonth(sessions: WorkSession[], key: string, timeZone = DEFAULT_TIMEZONE): WorkSession[] {
  return sessions.filter((s) => monthKey(s.start, timeZone) === key);
}

export interface CategorySummary {
  category: WorkCategoryId;
  label: string;
  plannedMinutes: number;
  actualMinutes: number;
}

export interface PeriodSummary {
  taMinutes: number;
  developmentMinutes: number;
  allocationMinutes: number;
  remainingMinutes: number;
  /** Minutes above the allocation; preserved and flagged for review, never discarded. */
  excessMinutes: number;
  ratio: number;
  warning: WarningLevel;
  byCategory: CategorySummary[];
  sessionCount: number;
}

export function warningLevel(ratio: number): WarningLevel {
  if (ratio > 1) return "over";
  if (ratio >= 1) return "100";
  if (ratio >= 0.9) return "90";
  if (ratio >= 0.8) return "80";
  return "none";
}

export function warningMessage(level: WarningLevel): string | null {
  switch (level) {
    case "80":
      return "80% of this week's allocation is used. Plan the remaining work.";
    case "90":
      return "90% of this week's allocation is used. Prioritize what must be finished.";
    case "100":
      return "The weekly allocation is fully used. Check with the professor before taking on more TA work.";
    case "over":
      return "Hours exceed the weekly allocation. Actual hours are preserved and flagged for professor review.";
    default:
      return null;
  }
}

export function summarize(
  sessions: WorkSession[],
  allocation: Allocation,
  weeklyHours: number,
  periodWeeks = 1,
): PeriodSummary {
  const ta = sessions.filter((s) => s.kind === "ta");
  const taMinutes = ta.reduce((a, s) => a + s.minutes, 0);
  const developmentMinutes = sessions.filter((s) => s.kind === "development").reduce((a, s) => a + s.minutes, 0);
  const allocationMinutes = Math.round(weeklyHours * 60 * periodWeeks);
  const ratio = allocationMinutes > 0 ? taMinutes / allocationMinutes : 0;
  const byCategory = WORK_CATEGORIES.map((c) => ({
    category: c.id,
    label: c.label,
    plannedMinutes: Math.round((allocation[c.id] ?? 0) * 60 * periodWeeks),
    actualMinutes: ta.filter((s) => s.category === c.id).reduce((a, s) => a + s.minutes, 0),
  }));
  return {
    taMinutes,
    developmentMinutes,
    allocationMinutes,
    remainingMinutes: Math.max(0, allocationMinutes - taMinutes),
    excessMinutes: Math.max(0, taMinutes - allocationMinutes),
    ratio,
    warning: warningLevel(ratio),
    byCategory,
    sessionCount: sessions.length,
  };
}

/** Sessions grouped by week key, most recent week first. */
export function weeklyTotals(
  sessions: WorkSession[],
  timeZone = DEFAULT_TIMEZONE,
): { week: string; taMinutes: number; developmentMinutes: number }[] {
  const map = new Map<string, { taMinutes: number; developmentMinutes: number }>();
  for (const s of sessions) {
    const k = weekKey(s.start, timeZone);
    const entry = map.get(k) ?? { taMinutes: 0, developmentMinutes: 0 };
    if (s.kind === "ta") entry.taMinutes += s.minutes;
    else entry.developmentMinutes += s.minutes;
    map.set(k, entry);
  }
  return [...map.entries()].map(([week, v]) => ({ week, ...v })).sort((a, b) => (a.week < b.week ? 1 : -1));
}

// ---------------------------------------------------------------------------
// Overlap and duplicate detection
// ---------------------------------------------------------------------------

export interface SessionConflict {
  type: "duplicate" | "overlap";
  a: string;
  b: string;
  overlapMinutes: number;
}

function interval(s: Pick<WorkSession, "start" | "end">): [number, number] {
  return [new Date(s.start).getTime(), new Date(s.end).getTime()];
}

/** Finds sessions that are exact duplicates or overlap in time. O(n log n). */
export function findConflicts(sessions: WorkSession[]): SessionConflict[] {
  const sorted = [...sessions].sort((x, y) => interval(x)[0] - interval(y)[0]);
  const conflicts: SessionConflict[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const [aStart, aEnd] = interval(sorted[i]);
    for (let j = i + 1; j < sorted.length; j++) {
      const [bStart, bEnd] = interval(sorted[j]);
      if (bStart >= aEnd) break;
      const overlap = Math.min(aEnd, bEnd) - Math.max(aStart, bStart);
      if (overlap <= 0) continue;
      conflicts.push({
        type: aStart === bStart && aEnd === bEnd ? "duplicate" : "overlap",
        a: sorted[i].id,
        b: sorted[j].id,
        overlapMinutes: Math.round(overlap / 60000),
      });
    }
  }
  return conflicts;
}

/** Conflicts a candidate session would create with existing sessions (ignoring `ignoreId`). */
export function conflictsForCandidate(
  candidate: Pick<WorkSession, "start" | "end">,
  sessions: WorkSession[],
  ignoreId?: string,
): SessionConflict[] {
  const [cStart, cEnd] = interval(candidate);
  const out: SessionConflict[] = [];
  for (const s of sessions) {
    if (s.id === ignoreId) continue;
    const [sStart, sEnd] = interval(s);
    const overlap = Math.min(cEnd, sEnd) - Math.max(cStart, sStart);
    if (overlap > 0) {
      out.push({
        type: cStart === sStart && cEnd === sEnd ? "duplicate" : "overlap",
        a: "candidate",
        b: s.id,
        overlapMinutes: Math.round(overlap / 60000),
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Timer state machine: idle -> running <-> paused -> stopped (session created)
// ---------------------------------------------------------------------------

export function startTimer(
  now: Date,
  opts: { category: WorkCategoryId; kind?: WorkKind; taskId?: string | null; note?: string },
): ActiveTimer {
  return {
    startedAt: now.toISOString(),
    runningSince: now.toISOString(),
    accumulatedMs: 0,
    category: opts.category,
    kind: opts.kind ?? "ta",
    taskId: opts.taskId ?? null,
    note: opts.note ?? "",
  };
}

export function timerElapsedMs(timer: ActiveTimer, now: Date): number {
  const running = timer.runningSince ? Math.max(0, now.getTime() - new Date(timer.runningSince).getTime()) : 0;
  return timer.accumulatedMs + running;
}

export function isTimerRunning(timer: ActiveTimer | null): boolean {
  return !!timer && timer.runningSince !== null;
}

export function pauseTimer(timer: ActiveTimer, now: Date): ActiveTimer {
  if (!timer.runningSince) return timer;
  return { ...timer, accumulatedMs: timerElapsedMs(timer, now), runningSince: null };
}

export function resumeTimer(timer: ActiveTimer, now: Date): ActiveTimer {
  if (timer.runningSince) return timer;
  return { ...timer, runningSince: now.toISOString() };
}

/** Minimum session length recorded from the timer; shorter runs are discarded as accidental. */
export const MIN_TIMER_MINUTES = 1;

/**
 * Stops the timer and returns the session to record, or null if the active
 * time was under one minute. `minutes` counts active time only.
 */
export function stopTimer(timer: ActiveTimer, now: Date, id: string): WorkSession | null {
  const elapsed = timerElapsedMs(timer, now);
  const minutes = Math.round(elapsed / 60000);
  if (minutes < MIN_TIMER_MINUTES) return null;
  return {
    id,
    start: timer.startedAt,
    end: now.toISOString(),
    minutes,
    category: timer.category,
    kind: timer.kind,
    taskId: timer.taskId,
    note: timer.note,
    source: "timer",
    corrections: [],
    createdAt: now.toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Manual entries and corrections
// ---------------------------------------------------------------------------

export interface ManualEntryInput {
  start: Date;
  end: Date;
  category: WorkCategoryId;
  kind: WorkKind;
  taskId: string | null;
  note: string;
}

export const MAX_SESSION_MINUTES = 12 * 60;

export function validateInterval(start: Date, end: Date, now = new Date()): string | null {
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Enter a valid start and end time.";
  if (end.getTime() <= start.getTime()) return "End time must be after start time.";
  const minutes = (end.getTime() - start.getTime()) / 60000;
  if (minutes < 1) return "Sessions must be at least one minute long.";
  if (minutes > MAX_SESSION_MINUTES) return "A single session cannot exceed 12 hours. Split it into separate entries.";
  if (start.getTime() > now.getTime() + 5 * 60000) return "Sessions cannot start in the future.";
  return null;
}

export function createManualSession(input: ManualEntryInput, id: string, now = new Date()): WorkSession {
  const error = validateInterval(input.start, input.end, now);
  if (error) throw new RangeError(error);
  return {
    id,
    start: input.start.toISOString(),
    end: input.end.toISOString(),
    minutes: Math.round((input.end.getTime() - input.start.getTime()) / 60000),
    category: input.category,
    kind: input.kind,
    taskId: input.taskId,
    note: input.note,
    source: "manual",
    corrections: [],
    createdAt: now.toISOString(),
  };
}

/**
 * Applies a correction while keeping the full previous value in history.
 * Corrections always require a reason. Timer sessions keep their active-minute
 * semantics: the corrected duration is the new wall-clock interval.
 */
export function correctSession(
  session: WorkSession,
  update: { start: Date; end: Date; category: WorkCategoryId; kind: WorkKind; note: string },
  reason: string,
  now = new Date(),
): WorkSession {
  if (reason.trim().length < 3) throw new RangeError("A correction reason is required.");
  const error = validateInterval(update.start, update.end, now);
  if (error) throw new RangeError(error);
  return {
    ...session,
    start: update.start.toISOString(),
    end: update.end.toISOString(),
    minutes: Math.round((update.end.getTime() - update.start.getTime()) / 60000),
    category: update.category,
    kind: update.kind,
    note: update.note,
    corrections: [
      ...session.corrections,
      {
        at: now.toISOString(),
        reason: reason.trim(),
        previous: {
          start: session.start,
          end: session.end,
          category: session.category,
          kind: session.kind,
          note: session.note,
        },
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// CSV export
// ---------------------------------------------------------------------------

/** Escapes a CSV field and neutralizes spreadsheet formula injection. */
export function csvField(value: string | number | null | undefined): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function sessionsToCsv(
  sessions: WorkSession[],
  taskTitles: Record<string, string>,
  timeZone = DEFAULT_TIMEZONE,
): string {
  const header = ["session_id", "week", "start_utc", "end_utc", "active_minutes", "hours", "kind", "category", "task", "source", "corrections", "note"];
  const rows = [...sessions]
    .sort((a, b) => (a.start < b.start ? -1 : 1))
    .map((s) =>
      [
        s.id,
        weekKey(s.start, timeZone),
        s.start,
        s.end,
        s.minutes,
        (s.minutes / 60).toFixed(2),
        s.kind,
        s.category,
        s.taskId ? (taskTitles[s.taskId] ?? s.taskId) : "",
        s.source,
        s.corrections.length,
        s.note,
      ]
        .map(csvField)
        .join(","),
    );
  return [header.join(","), ...rows].join("\r\n") + "\r\n";
}
