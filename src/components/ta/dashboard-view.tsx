"use client";

import { ArrowRight, CalendarClock, CircleCheck, Clock, FileText, FlaskConical, Gavel, ListChecks, Timer, Users } from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/common/stat-card";
import { EmptyState } from "@/components/common/states";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isTimerRunning, sessionsInWeek, summarize } from "@/lib/ta/hours";
import { TASK_STATUS_LABELS, type Task } from "@/lib/ta/schema";
import { dueState, sortTasks } from "@/lib/ta/tasks";
import { addDaysToKey, formatMinutes, localDateKey, weekKey, zonedParts } from "@/lib/time";
import { suggestWorkload } from "@/lib/ta/workload";
import { HoursMeter } from "./hours-meter";
import { DUE_LABEL, PRIORITY_TONE } from "./tasks-view";
import { categoryLabel, useTa } from "./workspace";

const WEEKDAY_NAMES = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function TaskList({ tasks, empty }: { tasks: Task[]; empty: string }) {
  const { state } = useTa();
  if (!tasks.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y">
      {tasks.map((t) => {
        const due = DUE_LABEL[dueState(t, new Date(), state.settings.timeZone)];
        return (
          <li key={t.id} className="flex items-start justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t.title}</p>
              <p className="text-xs text-muted-foreground">
                {categoryLabel(t.category)} · {TASK_STATUS_LABELS[t.status]}
                {t.dueDate && ` · due ${t.dueDate}`}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              {due && <ToneBadge tone={due.tone}>{due.label}</ToneBadge>}
              <ToneBadge tone={PRIORITY_TONE[t.priority]}>{t.priority}</ToneBadge>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function useTaOverview() {
  const { state } = useTa();
  const tz = state.settings.timeZone;
  const now = new Date();
  const today = localDateKey(now, tz);
  const week = weekKey(now, tz);
  const summary = summarize(sessionsInWeek(state.sessions, week, tz), state.settings.allocation, state.settings.weeklyAllocationHours);
  const open = sortTasks(state.tasks.filter((t) => t.status !== "completed"));
  const todayTasks = open.filter((t) => {
    const d = dueState(t, now, tz);
    return d === "overdue" || d === "today" || t.status === "in-progress";
  });
  const upcoming = open.filter((t) => t.dueDate && t.dueDate > today && t.dueDate <= addDaysToKey(today, 7));
  const awaitingReview = state.tasks.filter((t) => t.status === "awaiting-review");
  const decisions = open.filter((t) => (t.requiresReview && t.status === "awaiting-review") || t.blockers.trim());
  const labsReady = state.labPrep.filter((l) => l.status === "approved" || l.status === "ready-for-review").length;
  const onboardingDone = state.onboarding.filter((o) => o.status !== "pending").length;
  const weekday = zonedParts(now, tz).weekday;
  const nextOfficeHours = [...state.officeHours].sort((a, b) => ((a.weekday - weekday + 7) % 7) - ((b.weekday - weekday + 7) % 7) || a.start.localeCompare(b.start))[0];
  const draft = state.reportDrafts[week];
  return { state, tz, today, week, summary, open, todayTasks, upcoming, awaitingReview, decisions, labsReady, onboardingDone, nextOfficeHours, draft };
}

export function TaDashboardView() {
  const o = useTaOverview();
  const { state } = o;
  const supportTop = [...state.supportTopics].sort((a, b) => b.count - a.count).slice(0, 4);
  const workload = suggestWorkload(o.open, o.summary.remainingMinutes);
  const reportReady = o.draft?.reviewed ? "Reviewed" : o.draft ? "Draft saved" : "Not started";

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Hours this week" value={`${(o.summary.taMinutes / 60).toFixed(1)} h`} hint={`${formatMinutes(o.summary.remainingMinutes)} remaining of ${state.settings.weeklyAllocationHours} h`} icon={Clock} tone={o.summary.warning === "none" ? "brand" : "warning"} />
        <StatCard label="Due today / overdue" value={o.todayTasks.length} hint={`${o.upcoming.length} more in the next 7 days`} icon={CalendarClock} tone={o.todayTasks.length ? "warning" : "default"} />
        <StatCard label="Awaiting review" value={o.awaitingReview.length} hint="Tasks waiting on the professor" icon={Gavel} />
        <StatCard label="Labs ready" value={`${o.labsReady} / ${state.labPrep.length}`} hint="Ready for review or approved" icon={FlaskConical} tone="brand" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly workload planner</CardTitle>
          <CardDescription>Proposed priorities within the remaining assigned hours. Tasks are not scheduled or changed automatically.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <section>
            <h3 className="mb-2 text-sm font-semibold">Suggested work</h3>
            <ul className="divide-y text-sm">{workload.selected.map(t => <li key={t.id} className="flex items-start justify-between gap-3 py-2"><span>{t.title}</span><span className="shrink-0 text-muted-foreground">{formatMinutes(t.estimateMinutes)}</span></li>)}</ul>
            {!workload.selected.length && <p className="text-sm text-muted-foreground">No eligible estimated tasks fit the remaining hours.</p>}
            <p className="mt-3 text-sm"><strong>{formatMinutes(workload.remainingMinutes)}</strong> unallocated after suggested tasks.</p>
            {workload.deferred.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{workload.deferred.length} task(s) require reprioritization, estimates or blocker resolution. Discuss additional hours with the professor.</p>}
            <Button asChild className="mt-3" variant="outline"><Link href="/ta/tasks">Review priorities</Link></Button>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-semibold">Proposed allocation by category</h3>
            <ul className="divide-y text-sm">{o.summary.byCategory.map(category => <li key={category.category} className="flex items-start justify-between gap-3 py-2"><span>{category.label}</span><span className="shrink-0 text-muted-foreground">{formatMinutes(category.actualMinutes)} / {formatMinutes(category.plannedMinutes)}</span></li>)}</ul>
            <p className="mt-2 text-xs text-muted-foreground">Actual / planned. Independent development is tracked separately.</p>
          </section>
        </CardContent>
      </Card>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Today&apos;s responsibilities</CardTitle>
              <CardDescription>In progress, due today, or overdue</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/ta/tasks">
                All tasks <ArrowRight aria-hidden />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {o.todayTasks.length ? <TaskList tasks={o.todayTasks} empty="" /> : <EmptyState title="Nothing due today">Check upcoming deadlines or prepare ahead.</EmptyState>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Weekly allocation</CardTitle>
            <CardDescription>Warnings at 80%, 90% and 100%</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <HoursMeter summary={o.summary} />
            <Button asChild className="w-full" variant={isTimerRunning(state.timer) ? "secondary" : "default"}>
              <Link href="/ta/worklog">
                <Timer aria-hidden /> {state.timer ? "Open running timer" : "Start a work session"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="size-4 text-brand" aria-hidden /> Upcoming deadlines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TaskList tasks={o.upcoming.slice(0, 5)} empty="No deadlines in the next 7 days." />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gavel className="size-4 text-brand" aria-hidden /> Professor decisions needed
            </CardTitle>
            <CardDescription>Awaiting review or blocked</CardDescription>
          </CardHeader>
          <CardContent>
            {o.decisions.length ? (
              <ul className="space-y-2 text-sm">
                {o.decisions.slice(0, 5).map((t) => (
                  <li key={t.id}>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.blockers || "Awaiting professor review"}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No pending decisions.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4 text-brand" aria-hidden /> Office hours and support
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {o.nextOfficeHours ? (
              <p>
                Next: <span className="font-medium">{WEEKDAY_NAMES[o.nextOfficeHours.weekday]} {o.nextOfficeHours.start}–{o.nextOfficeHours.end}</span>
                <span className="block text-xs text-muted-foreground">{o.nextOfficeHours.location}</span>
              </p>
            ) : (
              <p className="text-muted-foreground">No office hours configured.</p>
            )}
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Top support topics</p>
              <ul className="space-y-1">
                {supportTop.length ? supportTop.map((s) => (
                  <li key={s.id} className="flex justify-between gap-2">
                    <span className="truncate">{s.topic}</span>
                    <span className="tabular-nums text-muted-foreground">{s.count}</span>
                  </li>
                )) : <li className="text-muted-foreground">None recorded.</li>}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4 text-brand" aria-hidden /> Weekly report readiness
              </CardTitle>
              <CardDescription>Reports are never sent automatically</CardDescription>
            </div>
            <ToneBadge tone={o.draft?.reviewed ? "success" : o.draft ? "warning" : "neutral"}>{reportReady}</ToneBadge>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/ta/reports">
                {o.draft ? "Continue report" : "Generate this week's draft"} <ArrowRight aria-hidden />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CircleCheck className="size-4 text-brand" aria-hidden /> Pre-semester onboarding
              </CardTitle>
              <CardDescription>Unconfirmed items stay Pending</CardDescription>
            </div>
            <ToneBadge tone={o.onboardingDone === state.onboarding.length ? "success" : "warning"}>
              {o.onboardingDone} / {state.onboarding.length} confirmed
            </ToneBadge>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/ta/resources">
                Review checklist <ArrowRight aria-hidden />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function TodayView() {
  const o = useTaOverview();
  const tz = o.tz;
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const minutesToday = o.state.sessions.filter((s) => s.kind === "ta" && localDateKey(s.start, tz) === o.today).reduce((a, s) => a + s.minutes, 0);
  const estimate = o.todayTasks.reduce((a, t) => a + t.estimateMinutes, 0);
  const weekday = zonedParts(new Date(), tz).weekday;
  const ohToday = o.state.officeHours.filter((h) => h.weekday === weekday);

  return (
    <div className="space-y-6">
      <p className="text-lg font-medium">{fmt}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Logged today" value={formatMinutes(minutesToday)} icon={Clock} tone="brand" />
        <StatCard label="Planned work today" value={formatMinutes(estimate)} hint={`${o.todayTasks.length} tasks`} icon={ListChecks} />
        <StatCard label="Left this week" value={formatMinutes(o.summary.remainingMinutes)} hint={o.summary.warning !== "none" ? "Allocation warning active" : undefined} icon={Timer} tone={o.summary.warning === "none" ? "default" : "warning"} />
      </div>
      {estimate > o.summary.remainingMinutes && (
        <p role="status" className="rounded-md border border-warning/50 bg-warning/10 p-3 text-sm">
          Today&apos;s estimates ({formatMinutes(estimate)}) exceed the hours left this week ({formatMinutes(o.summary.remainingMinutes)}). Consider re-prioritizing or asking the professor.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Focus list</CardTitle>
            <CardDescription>Ordered by due date, then priority</CardDescription>
          </CardHeader>
          <CardContent>
            {o.todayTasks.length ? <TaskList tasks={o.todayTasks} empty="" /> : <EmptyState title="Nothing scheduled today">Pull a task forward from the backlog or prepare next week&apos;s lab.</EmptyState>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s office hours</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {ohToday.length ? (
              <ul className="space-y-2">
                {ohToday.map((h) => (
                  <li key={h.id}>
                    <p className="font-medium">
                      {h.start}–{h.end}
                    </p>
                    <p className="text-muted-foreground">{h.location}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">None scheduled today.</p>
            )}
            <Button asChild variant="link" className="mt-2 px-0">
              <Link href="/ta/office-hours">Preparation checklist</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
