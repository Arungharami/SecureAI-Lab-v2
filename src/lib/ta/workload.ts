import type { Task } from "./schema";
import { sortTasks } from "./tasks";

/** Suggest only assigned/in-progress, unblocked work that fits the remaining
 * allocation. Never mutates task status, creates sessions or authorizes hours. */
export function suggestWorkload(tasks: Task[], remainingMinutes: number) {
  let left = Math.max(0, remainingMinutes);
  const selected: Task[] = [];
  const deferred: Task[] = [];
  for (const task of sortTasks(tasks)) {
    if (task.status !== "assigned" && task.status !== "in-progress") continue;
    if (task.blockers.trim() || task.estimateMinutes <= 0 || task.estimateMinutes > left) {
      deferred.push(task);
      continue;
    }
    selected.push(task);
    left -= task.estimateMinutes;
  }
  return { selected, deferred, remainingMinutes: left };
}
