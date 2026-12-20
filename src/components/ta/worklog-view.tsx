"use client";

import { ChevronLeft, ChevronRight, Download, History, Pause, Pencil, Play, Plus, Printer, Square, Trash, TriangleExclamationPoint, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useNow } from "@/lib/use-now";
import { downloadText } from "@/components/common/download";
import { EmptyState } from "@/components/common/states";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/local-store";
import {
  conflictsForCandidate,
  correctSession,
  createManualSession,
  findConflicts,
  isTimerRunning,
  pauseTimer,
  resumeTimer,
  sessionsInWeek,
  sessionsToCsv,
  startTimer,
  stopTimer,
  summarize,
  timerElapsedMs,
  validateInterval,
} from "@/lib/ta/hours";
import { WORK_CATEGORIES, type WorkCategoryId, type WorkKind, type WorkSession } from "@/lib/ta/schema";
import { addDaysToKey, formatClock, formatDateTime, formatMinutes, formatWeekRange, fromLocalInputValue, minutesToHours, toLocalInputValue, weekKey } from "@/lib/time";
import { HoursMeter } from "./hours-meter";
import { categoryLabel, useTa } from "./workspace";

function KindSelect({ id, value, onChange }: { id: string; value: WorkKind; onChange: (v: WorkKind) => void }) {
  return (
    <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value as WorkKind)}>
      <option value="ta">Assigned TA work</option>
      <option value="development">Prototype development (not TA hours)</option>
    </NativeSelect>
  );
}

function CategorySelect({ id, value, onChange }: { id: string; value: WorkCategoryId; onChange: (v: WorkCategoryId) => void }) {
  return (
    <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value as WorkCategoryId)}>
      {WORK_CATEGORIES.map((c) => (
        <option key={c.id} value={c.id}>
          {c.label}
        </option>
      ))}
    </NativeSelect>
  );
}

function TimerCard() {
  const { state, set } = useTa();
  const timer = state.timer;
  const running = isTimerRunning(timer);
  const now = useNow(running);
  const [category, setCategory] = useState<WorkCategoryId>("grading");
  const [kind, setKind] = useState<WorkKind>("ta");
  const [taskId, setTaskId] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const openTasks = state.tasks.filter((t) => t.status !== "completed");
  // While paused, elapsed time is the accumulated total and does not depend on the clock.
  const elapsed = timer ? (running && now ? timerElapsedMs(timer, new Date(now)) : timer.accumulatedMs) : 0;

  function start() {
    setMessage(null);
    set((s) => ({ ...s, timer: startTimer(new Date(), { category, kind, taskId: taskId || null, note }) }));
  }
  function stop() {
    set((s) => {
      if (!s.timer) return s;
      const session = stopTimer(s.timer, new Date(), newId("s"));
      setMessage(session ? `Saved ${formatMinutes(session.minutes)} to ${categoryLabel(session.category)}.` : "Under one minute of active time; nothing was saved.");
      return { ...s, timer: null, sessions: session ? [...s.sessions, session] : s.sessions };
    });
    setNote("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Work timer</CardTitle>
        <CardDescription>Counts active time only. Paused time is excluded.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight" aria-live="off" data-testid="timer-clock">
            {formatClock(elapsed)}
          </p>
          {timer && <ToneBadge tone={running ? "brand" : "warning"}>{running ? "Running" : "Paused"}</ToneBadge>}
        </div>
        {timer ? (
          <p className="text-sm text-muted-foreground">
            {timer.kind === "development" ? "Prototype development" : categoryLabel(timer.category)}
            {timer.taskId && ` · ${state.tasks.find((t) => t.id === timer.taskId)?.title ?? "task"}`}
            {timer.note && ` · ${timer.note}`} · started {formatDateTime(timer.startedAt, state.settings.timeZone)}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="timer-kind" label="Type of work">
              <KindSelect id="timer-kind" value={kind} onChange={setKind} />
            </Field>
            <Field id="timer-category" label="Category">
              <CategorySelect id="timer-category" value={category} onChange={setCategory} />
            </Field>
            <Field id="timer-task" label="Task (optional)">
              <NativeSelect id="timer-task" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                <option value="">No linked task</option>
                {openTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="timer-note" label="Note (optional)">
              <Input id="timer-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="What are you working on?" />
            </Field>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {!timer && (
            <Button onClick={start}>
              <Play aria-hidden /> Start
            </Button>
          )}
          {timer && running && (
            <Button variant="secondary" onClick={() => set((s) => (s.timer ? { ...s, timer: pauseTimer(s.timer, new Date()) } : s))}>
              <Pause aria-hidden /> Pause
            </Button>
          )}
          {timer && !running && (
            <Button variant="secondary" onClick={() => set((s) => (s.timer ? { ...s, timer: resumeTimer(s.timer, new Date()) } : s))}>
              <Play aria-hidden /> Resume
            </Button>
          )}
          {timer && (
            <>
              <Button onClick={stop}>
                <Square aria-hidden /> Stop and save
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  if (window.confirm("Discard this timer without saving?")) set((s) => ({ ...s, timer: null }));
                }}
              >
                <X aria-hidden /> Discard
              </Button>
            </>
          )}
        </div>
        {message && (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ManualEntryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, set } = useTa();
  const tz = state.settings.timeZone;
  const [defaultEnd] = useState(() => new Date(Math.floor(Date.now() / 300000) * 300000));
  const [start, setStart] = useState(() => toLocalInputValue(new Date(defaultEnd.getTime() - 3600000), tz));
  const [end, setEnd] = useState(() => toLocalInputValue(defaultEnd, tz));
  const [category, setCategory] = useState<WorkCategoryId>("grading");
  const [kind, setKind] = useState<WorkKind>("ta");
  const [taskId, setTaskId] = useState("");
  const [note, setNote] = useState("");
  const [acceptOverlap, setAcceptOverlap] = useState(false);

  let error: string | null = null;
  let startDate: Date | null = null;
  let endDate: Date | null = null;
  try {
    startDate = fromLocalInputValue(start, tz);
    endDate = fromLocalInputValue(end, tz);
    error = validateInterval(startDate, endDate);
  } catch {
    error = "Enter a valid start and end time.";
  }
  const conflicts = !error && startDate && endDate ? conflictsForCandidate({ start: startDate.toISOString(), end: endDate.toISOString() }, state.sessions) : [];
  const duplicate = conflicts.some((c) => c.type === "duplicate");

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (error || !startDate || !endDate || duplicate || (conflicts.length > 0 && !acceptOverlap)) return;
    const session = createManualSession({ start: startDate, end: endDate, category, kind, taskId: taskId || null, note: note.trim() }, newId("s"));
    set((s) => ({ ...s, sessions: [...s.sessions, session] }));
    onOpenChange(false);
    setNote("");
    setAcceptOverlap(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={save} className="space-y-4" noValidate>
          <DialogHeader>
            <DialogTitle>Add a manual time entry</DialogTitle>
            <DialogDescription>Times are in {tz.replace("_", " ")}.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="m-start" label="Start">
              <Input id="m-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required aria-invalid={!!error} />
            </Field>
            <Field id="m-end" label="End">
              <Input id="m-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required aria-invalid={!!error} />
            </Field>
            <Field id="m-kind" label="Type of work">
              <KindSelect id="m-kind" value={kind} onChange={setKind} />
            </Field>
            <Field id="m-category" label="Category">
              <CategorySelect id="m-category" value={category} onChange={setCategory} />
            </Field>
            <Field id="m-task" label="Task (optional)" className="sm:col-span-2">
              <NativeSelect id="m-task" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                <option value="">No linked task</option>
                {state.tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="m-note" label="Note (optional)" className="sm:col-span-2">
              <Input id="m-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {!error && startDate && endDate && <p className="text-sm text-muted-foreground">Duration: {formatMinutes((endDate.getTime() - startDate.getTime()) / 60000)}</p>}
          {conflicts.length > 0 && (
            <div role="alert" className="rounded-md border border-warning/50 bg-warning/10 p-3 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <TriangleExclamationPoint className="size-4 text-warning" aria-hidden />
                {duplicate ? "This exactly duplicates an existing session and cannot be saved." : `Overlaps ${conflicts.length} existing session(s).`}
              </p>
              {!duplicate && (
                <div className="mt-2 flex items-center gap-2">
                  <Checkbox id="accept-overlap" checked={acceptOverlap} onCheckedChange={(v) => setAcceptOverlap(v === true)} />
                  <Label htmlFor="accept-overlap" className="font-normal">
                    I confirm the overlap is intentional
                  </Label>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!!error || duplicate || (conflicts.length > 0 && !acceptOverlap)}>
              Save entry
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CorrectionDialog({ session, onClose }: { session: WorkSession; onClose: () => void }) {
  const { state, set } = useTa();
  const tz = state.settings.timeZone;
  const [start, setStart] = useState(toLocalInputValue(session.start, tz));
  const [end, setEnd] = useState(toLocalInputValue(session.end, tz));
  const [category, setCategory] = useState(session.category);
  const [kind, setKind] = useState(session.kind);
  const [note, setNote] = useState(session.note);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      const updated = correctSession(session, { start: fromLocalInputValue(start, tz), end: fromLocalInputValue(end, tz), category, kind, note }, reason);
      set((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === session.id ? updated : x)) }));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the correction.");
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={save} className="space-y-4" noValidate>
          <DialogHeader>
            <DialogTitle>Correct a time entry</DialogTitle>
            <DialogDescription>The original values are kept in the correction history.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="c-start" label="Start">
              <Input id="c-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field id="c-end" label="End">
              <Input id="c-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
            </Field>
            <Field id="c-kind" label="Type of work">
              <KindSelect id="c-kind" value={kind} onChange={setKind} />
            </Field>
            <Field id="c-category" label="Category">
              <CategorySelect id="c-category" value={category} onChange={setCategory} />
            </Field>
            <Field id="c-note" label="Note" className="sm:col-span-2">
              <Input id="c-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <Field id="c-reason" label="Reason for correction (required)" className="sm:col-span-2" error={error}>
              <Textarea id="c-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Forgot to stop the timer" required />
            </Field>
          </div>
          {session.corrections.length > 0 && (
            <div className="rounded-md border p-3 text-xs">
              <p className="mb-1 font-medium">History</p>
              <ul className="space-y-1 text-muted-foreground">
                {session.corrections.map((c) => (
                  <li key={c.at}>
                    {formatDateTime(c.at, tz)}: {c.reason} (was {formatDateTime(c.previous.start, tz)} – {formatDateTime(c.previous.end, tz, { hour: "numeric", minute: "2-digit" })},{" "}
                    {categoryLabel(c.previous.category)})
                  </li>
                ))}
              </ul>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={reason.trim().length < 3}>
              Save correction
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function WorklogView() {
  const { state, set } = useTa();
  const tz = state.settings.timeZone;
  const [week, setWeek] = useState(() => weekKey(new Date(), tz));
  const [manualOpen, setManualOpen] = useState(false);
  const [editing, setEditing] = useState<WorkSession | null>(null);

  const weekSessions = useMemo(
    () => sessionsInWeek(state.sessions, week, tz).sort((a, b) => (a.start < b.start ? 1 : -1)),
    [state.sessions, week, tz],
  );
  const summary = summarize(weekSessions, state.settings.allocation, state.settings.weeklyAllocationHours);
  const conflicts = findConflicts(state.sessions);
  const conflictIds = new Set(conflicts.flatMap((c) => [c.a, c.b]));
  const taskTitles = Object.fromEntries(state.tasks.map((t) => [t.id, t.title]));
  const isCurrentWeek = week === weekKey(new Date(), tz);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <TimerCard />
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Week of {formatWeekRange(week)}</CardTitle>
              <CardDescription>{isCurrentWeek ? "Current week" : "Past or future week"} · {tz.replace("_", " ")}</CardDescription>
            </div>
            <div className="no-print flex gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => setWeek(addDaysToKey(week, -7))} aria-label="Previous week">
                <ChevronLeft aria-hidden />
              </Button>
              <Button variant="outline" size="icon-sm" onClick={() => setWeek(addDaysToKey(week, 7))} aria-label="Next week">
                <ChevronRight aria-hidden />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <HoursMeter summary={summary} />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Planned</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.byCategory.map((c) => (
                  <TableRow key={c.category}>
                    <TableCell className="py-1.5">{c.label}</TableCell>
                    <TableCell className="py-1.5 text-right tabular-nums text-muted-foreground">{minutesToHours(c.plannedMinutes)} h</TableCell>
                    <TableCell className={`py-1.5 text-right tabular-nums ${c.actualMinutes > c.plannedMinutes ? "font-medium text-warning" : ""}`}>
                      {minutesToHours(c.actualMinutes)} h
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {conflicts.length > 0 && (
        <div role="alert" className="flex items-start gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4 text-sm">
          <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <div>
            <p className="font-medium">
              {conflicts.length} overlapping or duplicate session pair{conflicts.length > 1 ? "s" : ""} detected
            </p>
            <p className="text-muted-foreground">Highlighted rows overlap another entry. Correct or delete them so hours are not double-counted.</p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Sessions this week</CardTitle>
            <CardDescription>{weekSessions.length} entries · corrections keep full history</CardDescription>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Button onClick={() => setManualOpen(true)}>
              <Plus aria-hidden /> Manual entry
            </Button>
            <Button variant="outline" onClick={() => downloadText(`ta-hours-week-${week}.csv`, sessionsToCsv(weekSessions, taskTitles, tz), "text/csv")} disabled={!weekSessions.length}>
              <Download aria-hidden /> Week CSV
            </Button>
            <Button variant="outline" onClick={() => downloadText("ta-hours-all.csv", sessionsToCsv(state.sessions, taskTitles, tz), "text/csv")} disabled={!state.sessions.length}>
              <Download aria-hidden /> All CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer aria-hidden /> Print
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {weekSessions.length === 0 ? (
            <EmptyState title="No sessions this week">Start the timer or add a manual entry.</EmptyState>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="hidden md:table-cell">Note / task</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                  <TableHead className="no-print w-24 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {weekSessions.map((s) => (
                  <TableRow key={s.id} className={conflictIds.has(s.id) ? "bg-warning/10" : undefined}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(s.start, tz, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                      <span className="text-muted-foreground"> – {formatDateTime(s.end, tz, { hour: "numeric", minute: "2-digit" })}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {s.kind === "development" ? <ToneBadge tone="info">Development</ToneBadge> : <span>{categoryLabel(s.category)}</span>}
                        {s.source === "manual" && <ToneBadge>Manual</ToneBadge>}
                        {s.corrections.length > 0 && (
                          <ToneBadge tone="warning">
                            <History className="size-3" aria-hidden /> {s.corrections.length}
                          </ToneBadge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-xs truncate text-muted-foreground md:table-cell">{[s.note, s.taskId ? taskTitles[s.taskId] : ""].filter(Boolean).join(" · ") || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatMinutes(s.minutes)}</TableCell>
                    <TableCell className="no-print text-right">
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(s)} aria-label={`Correct session on ${formatDateTime(s.start, tz)}`}>
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete session on ${formatDateTime(s.start, tz)}`}
                        onClick={() => {
                          if (window.confirm("Delete this session? This cannot be undone.")) set((st) => ({ ...st, sessions: st.sessions.filter((x) => x.id !== s.id) }));
                        }}
                      >
                        <Trash aria-hidden />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      {manualOpen && <ManualEntryDialog open={manualOpen} onOpenChange={setManualOpen} />}
      {editing && <CorrectionDialog session={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
