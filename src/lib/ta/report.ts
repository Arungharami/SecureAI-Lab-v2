import { formatMinutes, formatWeekRange, minutesToHours, weekBounds } from "@/lib/time";
import { sessionsInWeek, summarize, warningMessage, type PeriodSummary } from "./hours";
import { TASK_STATUS_LABELS, WORK_CATEGORIES, type TaState, type Task } from "./schema";

/**
 * Weekly TA report generator.
 *
 * Produces a draft only. Reports are never sent automatically: the TA edits
 * the Markdown, confirms review, and then copies, downloads, or prints it.
 */

export interface WeeklyReportData {
  weekKey: string;
  weekNumber: number | null;
  dateRange: string;
  summary: PeriodSummary;
  assigned: Task[];
  completed: Task[];
  awaitingReview: Task[];
  blocked: Task[];
  decisionsRequested: Task[];
  nextWeek: Task[];
  labPrep: TaState["labPrep"];
  supportTopics: TaState["supportTopics"];
}

/**
 * Semester week number relative to a configurable first-week Monday.
 * Returns null when no semester start is configured (official dates are not invented).
 */
export function semesterWeekNumber(weekKey: string, semesterStartWeek: string | null): number | null {
  if (!semesterStartWeek) return null;
  const a = Date.parse(`${weekKey}T00:00:00Z`);
  const b = Date.parse(`${semesterStartWeek}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  const n = Math.round((a - b) / (7 * 86400000)) + 1;
  return n >= 1 ? n : null;
}

export function buildWeeklyReport(state: TaState, weekKey: string, semesterStartWeek: string | null = null): WeeklyReportData {
  const tz = state.settings.timeZone;
  const { start, end } = weekBounds(weekKey, tz);
  const weekSessions = sessionsInWeek(state.sessions, weekKey, tz);
  const summary = summarize(weekSessions, state.settings.allocation, state.settings.weeklyAllocationHours);
  const inWeek = (iso: string | null) => !!iso && new Date(iso) >= start && new Date(iso) < end;
  const open = state.tasks.filter((t) => t.status !== "completed");
  const nextWeekEnd = new Date(end.getTime() + 7 * 86400000).toISOString().slice(0, 10);

  return {
    weekKey,
    weekNumber: semesterWeekNumber(weekKey, semesterStartWeek),
    dateRange: formatWeekRange(weekKey),
    summary,
    assigned: open.filter((t) => t.status !== "backlog"),
    completed: state.tasks.filter((t) => t.status === "completed" && inWeek(t.completedAt)),
    awaitingReview: state.tasks.filter((t) => t.status === "awaiting-review"),
    blocked: open.filter((t) => t.blockers.trim().length > 0),
    decisionsRequested: open.filter((t) => t.requiresReview && t.status === "awaiting-review"),
    nextWeek: open.filter((t) => !t.dueDate || t.dueDate <= nextWeekEnd).slice(0, 8),
    labPrep: state.labPrep,
    supportTopics: [...state.supportTopics].filter((t) => t.count > 0).sort((a, b) => b.count - a.count),
  };
}

function bullet(items: string[], empty = "None recorded."): string {
  return items.length ? items.map((i) => `- ${i}`).join("\n") : `- ${empty}`;
}

/** Strips characters that would break Markdown table cells or headings. */
function md(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

export function reportToMarkdown(r: WeeklyReportData, author = "Teaching Assistant"): string {
  const s = r.summary;
  const warning = warningMessage(s.warning);
  const title = r.weekNumber ? `Week ${r.weekNumber} TA Report` : "Weekly TA Report";
  const lines: string[] = [
    `# ${title}`,
    "",
    `**Reporting period:** ${r.dateRange}  `,
    `**Prepared by:** ${author}  `,
    `**Status:** Draft. Reviewed by the TA before sharing. Not an official payroll or timekeeping record.`,
    "",
    "## 1. Hours summary",
    "",
    `- Total TA hours: **${minutesToHours(s.taMinutes)} h** of ${minutesToHours(s.allocationMinutes)} h allocated (${Math.round(s.ratio * 100)}%)`,
    `- Remaining: ${formatMinutes(s.remainingMinutes)}`,
  ];
  if (s.excessMinutes > 0) lines.push(`- **Excess hours flagged for review:** ${formatMinutes(s.excessMinutes)}`);
  if (warning) lines.push(`- Note: ${warning}`);
  if (s.developmentMinutes > 0) {
    lines.push(`- Independent prototype development (not counted as TA hours): ${formatMinutes(s.developmentMinutes)}`);
  }
  lines.push("", "| Category | Planned | Actual |", "| --- | ---: | ---: |");
  for (const c of s.byCategory) {
    lines.push(`| ${c.label} | ${minutesToHours(c.plannedMinutes)} h | ${minutesToHours(c.actualMinutes)} h |`);
  }
  lines.push(
    "",
    "## 2. Assigned responsibilities",
    "",
    bullet(r.assigned.map((t) => `${md(t.title)} (${TASK_STATUS_LABELS[t.status]}${t.dueDate ? `, due ${t.dueDate}` : ""})`)),
    "",
    "## 3. Completed tasks",
    "",
    bullet(r.completed.map((t) => `${md(t.title)}${t.evidence ? ` — evidence: ${md(t.evidence)}` : ""}`)),
    "",
    "## 4. Laboratory preparation status",
    "",
    bullet(
      r.labPrep.map((l) => {
        const done = l.steps.filter((x) => x.done).length;
        return `${md(l.title)}: ${l.status.replace(/-/g, " ")} (${done}/${l.steps.length} steps)`;
      }),
    ),
    "",
    "## 5. General student support topics (anonymous, aggregate)",
    "",
    bullet(r.supportTopics.map((t) => `${md(t.topic)} (${t.count})`)),
    "",
    "## 6. Outstanding problems and blockers",
    "",
    bullet(r.blocked.map((t) => `${md(t.title)}: ${md(t.blockers)}`)),
    "",
    "## 7. Decisions requested from the professor",
    "",
    bullet(r.decisionsRequested.map((t) => `${md(t.title)}${t.professorRef ? ` (ref: ${md(t.professorRef)})` : ""}`)),
    "",
    "## 8. Next-week priorities",
    "",
    bullet(r.nextWeek.map((t) => `${md(t.title)} [${t.priority}]`)),
    "",
    "---",
    "",
    `Category definitions: ${WORK_CATEGORIES.map((c) => c.label).join("; ")}.`,
    "",
  );
  return lines.join("\n");
}
