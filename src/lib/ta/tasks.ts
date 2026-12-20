import { addDaysToKey, DEFAULT_TIMEZONE, localDateKey } from "@/lib/time";
import {
  TASK_STATUSES,
  taskInputSchema,
  taskSchema,
  type Task,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
  type WorkCategoryId,
} from "./schema";

/**
 * Task lifecycle: Backlog -> Assigned -> In Progress -> Awaiting Review -> Completed.
 *
 * Tasks may move one step forward or back. A task that requires professor
 * review must pass through "Awaiting Review" before completion, and completing
 * a task that requires review also requires recorded evidence.
 */

const ORDER: Record<TaskStatus, number> = Object.fromEntries(TASK_STATUSES.map((s, i) => [s, i])) as Record<TaskStatus, number>;

export function allowedTransitions(task: Pick<Task, "status" | "requiresReview">): TaskStatus[] {
  const i = ORDER[task.status];
  const next: TaskStatus[] = [];
  if (i > 0) next.push(TASK_STATUSES[i - 1]);
  if (i < TASK_STATUSES.length - 1) next.push(TASK_STATUSES[i + 1]);
  // Tasks that do not require review may be completed directly from "in progress".
  if (task.status === "in-progress" && !task.requiresReview) next.push("completed");
  return next;
}

export function canTransition(task: Task, to: TaskStatus): { ok: true } | { ok: false; reason: string } {
  if (task.status === to) return { ok: false, reason: "Task is already in that status." };
  if (!allowedTransitions(task).includes(to)) {
    return { ok: false, reason: `Cannot move from ${task.status} to ${to}.` };
  }
  if (to === "completed" && task.requiresReview && task.evidence.trim().length === 0) {
    return { ok: false, reason: "Record completion evidence before completing a task that requires review." };
  }
  return { ok: true };
}

export function transitionTask(task: Task, to: TaskStatus, now = new Date()): Task {
  const check = canTransition(task, to);
  if (!check.ok) throw new Error(check.reason);
  return {
    ...task,
    status: to,
    updatedAt: now.toISOString(),
    completedAt: to === "completed" ? now.toISOString() : null,
  };
}

export function createTask(input: TaskInput, id: string, now = new Date()): Task {
  const parsed = taskInputSchema.parse(input);
  return taskSchema.parse({
    ...parsed,
    id,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: parsed.status === "completed" ? now.toISOString() : null,
  });
}

export function updateTask(task: Task, input: Partial<TaskInput>, now = new Date()): Task {
  const merged = taskInputSchema.parse({ ...task, ...input });
  return taskSchema.parse({ ...task, ...merged, updatedAt: now.toISOString() });
}

/** For weekly recurring tasks: the next instance, due seven days after the completed one. */
export function nextRecurrence(task: Task, id: string, now = new Date()): Task | null {
  if (task.recurrence !== "weekly" || task.status !== "completed") return null;
  return {
    ...task,
    id,
    status: "assigned",
    evidence: "",
    blockers: "",
    dueDate: task.dueDate ? addDaysToKey(task.dueDate, 7) : null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null,
  };
}

export interface TaskFilter {
  query?: string;
  status?: TaskStatus | "all" | "open";
  category?: WorkCategoryId | "all";
  priority?: TaskPriority | "all";
}

export function filterTasks(tasks: Task[], f: TaskFilter): Task[] {
  const q = f.query?.trim().toLowerCase() ?? "";
  return tasks.filter((t) => {
    if (f.status === "open" && t.status === "completed") return false;
    if (f.status && f.status !== "all" && f.status !== "open" && t.status !== f.status) return false;
    if (f.category && f.category !== "all" && t.category !== f.category) return false;
    if (f.priority && f.priority !== "all" && t.priority !== f.priority) return false;
    if (q && !`${t.title} ${t.description} ${t.professorRef} ${t.blockers}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

const PRIORITY_RANK: Record<TaskPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

/** Open tasks first, then by due date (soonest first, undated last), then priority. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const ac = a.status === "completed" ? 1 : 0;
    const bc = b.status === "completed" ? 1 : 0;
    if (ac !== bc) return ac - bc;
    const ad = a.dueDate ?? "9999-12-31";
    const bd = b.dueDate ?? "9999-12-31";
    if (ad !== bd) return ad < bd ? -1 : 1;
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });
}

export type DueState = "overdue" | "today" | "soon" | "later" | "none" | "done";

export function dueState(task: Pick<Task, "dueDate" | "status">, now = new Date(), timeZone = DEFAULT_TIMEZONE): DueState {
  if (task.status === "completed") return "done";
  if (!task.dueDate) return "none";
  const today = localDateKey(now, timeZone);
  if (task.dueDate < today) return "overdue";
  if (task.dueDate === today) return "today";
  if (task.dueDate <= addDaysToKey(today, 3)) return "soon";
  return "later";
}
