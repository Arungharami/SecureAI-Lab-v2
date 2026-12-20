"use client";

import { ArrowLeft, ArrowRight, Check, Pencil, Plus, Repeat, Search, Trash } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/states";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/local-store";
import { TASK_STATUSES, TASK_STATUS_LABELS, WORK_CATEGORIES, taskInputSchema, type Task, type TaskInput, type TaskPriority, type TaskStatus } from "@/lib/ta/schema";
import { allowedTransitions, canTransition, createTask, dueState, filterTasks, nextRecurrence, sortTasks, transitionTask, updateTask, type DueState, type TaskFilter } from "@/lib/ta/tasks";
import { formatMinutes } from "@/lib/time";
import { categoryLabel, useTa } from "./workspace";

export const PRIORITY_TONE: Record<TaskPriority, Tone> = { critical: "danger", high: "warning", medium: "info", low: "neutral" };
export const DUE_LABEL: Record<DueState, { label: string; tone: Tone } | null> = {
  overdue: { label: "Overdue", tone: "danger" },
  today: { label: "Due today", tone: "warning" },
  soon: { label: "Due soon", tone: "info" },
  later: null,
  none: null,
  done: null,
};

const EMPTY: TaskInput = {
  title: "",
  description: "",
  professorRef: "",
  priority: "medium",
  category: "lab-prep",
  status: "assigned",
  dueDate: null,
  estimateMinutes: 60,
  evidence: "",
  blockers: "",
  requiresReview: false,
  recurrence: "none",
};

export function TaskDialog({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { set } = useTa();
  const [form, setForm] = useState<TaskInput>(() => (task ? { ...task } : { ...EMPTY }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const upd = <K extends keyof TaskInput>(k: K, v: TaskInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    const parsed = taskInputSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    set((s) => ({
      ...s,
      tasks: task ? s.tasks.map((t) => (t.id === task.id ? updateTask(t, parsed.data) : t)) : [...s.tasks, createTask(parsed.data, newId("t"))],
    }));
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={save} className="space-y-4" noValidate>
          <DialogHeader>
            <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
            <DialogDescription>Do not include student names, grades or private message contents.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="t-title" label="Title" error={errors.title} className="sm:col-span-2">
              <Input id="t-title" value={form.title} maxLength={160} onChange={(e) => upd("title", e.target.value)} aria-invalid={!!errors.title} autoFocus />
            </Field>
            <Field id="t-desc" label="Description" className="sm:col-span-2">
              <Textarea id="t-desc" value={form.description} maxLength={4000} onChange={(e) => upd("description", e.target.value)} />
            </Field>
            <Field id="t-ref" label="Professor instruction reference" hint="A pointer such as 'Meeting 2027-01-12', not the message itself.">
              <Input id="t-ref" value={form.professorRef} maxLength={160} onChange={(e) => upd("professorRef", e.target.value)} />
            </Field>
            <Field id="t-due" label="Due date">
              <Input id="t-due" type="date" value={form.dueDate ?? ""} onChange={(e) => upd("dueDate", e.target.value || null)} />
            </Field>
            <Field id="t-priority" label="Priority">
              <NativeSelect id="t-priority" value={form.priority} onChange={(e) => upd("priority", e.target.value as TaskPriority)}>
                {(["critical", "high", "medium", "low"] as const).map((p) => (
                  <option key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="t-category" label="Category">
              <NativeSelect id="t-category" value={form.category} onChange={(e) => upd("category", e.target.value as TaskInput["category"])}>
                {WORK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="t-status" label="Status">
              <NativeSelect id="t-status" value={form.status} onChange={(e) => upd("status", e.target.value as TaskStatus)} disabled={!!task}>
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="t-estimate" label="Estimate (minutes)" error={errors.estimateMinutes}>
              <Input id="t-estimate" type="number" min={0} max={2400} step={15} value={form.estimateMinutes ?? 0} onChange={(e) => upd("estimateMinutes", Number(e.target.value))} />
            </Field>
            <Field id="t-evidence" label="Completion evidence" hint="Where the result can be verified." className="sm:col-span-2">
              <Textarea id="t-evidence" value={form.evidence} maxLength={2000} onChange={(e) => upd("evidence", e.target.value)} />
            </Field>
            <Field id="t-blockers" label="Blockers" className="sm:col-span-2">
              <Textarea id="t-blockers" value={form.blockers} maxLength={2000} onChange={(e) => upd("blockers", e.target.value)} />
            </Field>
            <div className="flex items-center gap-2">
              <Checkbox id="t-review" checked={form.requiresReview} onCheckedChange={(v) => upd("requiresReview", v === true)} />
              <Label htmlFor="t-review" className="font-normal">
                Requires professor review
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="t-recur" checked={form.recurrence === "weekly"} onCheckedChange={(v) => upd("recurrence", v === true ? "weekly" : "none")} />
              <Label htmlFor="t-recur" className="font-normal">
                Repeats weekly
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{task ? "Save changes" : "Create task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TaskRow({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const { state, set } = useTa();
  const [error, setError] = useState<string | null>(null);
  const due = DUE_LABEL[dueState(task, new Date(), state.settings.timeZone)];
  const spent = state.sessions.filter((s) => s.taskId === task.id).reduce((a, s) => a + s.minutes, 0);
  const transitions = allowedTransitions(task);
  const idx = TASK_STATUSES.indexOf(task.status);

  function move(to: TaskStatus) {
    const check = canTransition(task, to);
    if (!check.ok) {
      setError(check.reason);
      return;
    }
    setError(null);
    set((s) => {
      const moved = transitionTask(task, to);
      const next = nextRecurrence(moved, newId("t"));
      return { ...s, tasks: [...s.tasks.map((t) => (t.id === task.id ? moved : t)), ...(next ? [next] : [])] };
    });
  }

  const forward = transitions.filter((t) => TASK_STATUSES.indexOf(t) > idx);
  const back = transitions.find((t) => TASK_STATUSES.indexOf(t) < idx);

  return (
    <li className="rounded-lg border bg-card p-4" data-testid="task-row">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className={`font-medium ${task.status === "completed" ? "text-muted-foreground line-through" : ""}`}>{task.title}</h3>
            {task.recurrence === "weekly" && <Repeat className="size-3.5 text-muted-foreground" aria-label="Repeats weekly" />}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <ToneBadge tone={task.status === "completed" ? "success" : task.status === "awaiting-review" ? "warning" : "neutral"}>{TASK_STATUS_LABELS[task.status]}</ToneBadge>
            <ToneBadge tone={PRIORITY_TONE[task.priority]}>{task.priority}</ToneBadge>
            <span className="text-muted-foreground">{categoryLabel(task.category)}</span>
            {task.dueDate && <span className="text-muted-foreground">· due {task.dueDate}</span>}
            {due && <ToneBadge tone={due.tone}>{due.label}</ToneBadge>}
            {task.requiresReview && <ToneBadge tone="brand">Needs review</ToneBadge>}
          </div>
          {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
          {task.blockers && (
            <p className="text-sm">
              <span className="font-medium text-destructive">Blocker:</span> {task.blockers}
            </p>
          )}
          {task.evidence && (
            <p className="text-sm">
              <span className="font-medium">Evidence:</span> <span className="text-muted-foreground">{task.evidence}</span>
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Estimate {formatMinutes(task.estimateMinutes)} · logged {formatMinutes(spent)}
            {task.professorRef && ` · ref: ${task.professorRef}`}
          </p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-1.5">
          {back && (
            <Button variant="ghost" size="sm" onClick={() => move(back)} aria-label={`Move "${task.title}" back to ${TASK_STATUS_LABELS[back]}`}>
              <ArrowLeft aria-hidden /> {TASK_STATUS_LABELS[back]}
            </Button>
          )}
          {forward.map((to) => (
            <Button key={to} variant={to === "completed" ? "default" : "outline"} size="sm" onClick={() => move(to)} aria-label={`Move "${task.title}" to ${TASK_STATUS_LABELS[to]}`}>
              {to === "completed" ? <Check aria-hidden /> : <ArrowRight aria-hidden />} {TASK_STATUS_LABELS[to]}
            </Button>
          ))}
          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(task)} aria-label={`Edit "${task.title}"`}>
            <Pencil aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete "${task.title}"`}
            onClick={() => {
              if (window.confirm(`Delete "${task.title}"?`)) set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== task.id) }));
            }}
          >
            <Trash aria-hidden />
          </Button>
        </div>
      </div>
    </li>
  );
}

export function TasksView() {
  const { state } = useTa();
  const [filter, setFilter] = useState<TaskFilter>({ query: "", status: "open", category: "all", priority: "all" });
  const [editing, setEditing] = useState<Task | null | "new">(null);
  const visible = sortTasks(filterTasks(state.tasks, filter));
  const counts = Object.fromEntries(TASK_STATUSES.map((s) => [s, state.tasks.filter((t) => t.status === s).length])) as Record<TaskStatus, number>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {TASK_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter((f) => ({ ...f, status: f.status === s ? "open" : s }))}
            aria-pressed={filter.status === s}
            className="rounded-lg border bg-card px-3 py-2 text-left transition-colors hover:bg-muted aria-pressed:border-brand aria-pressed:bg-accent"
          >
            <p className="text-xs text-muted-foreground">{TASK_STATUS_LABELS[s]}</p>
            <p className="text-xl font-semibold tabular-nums">{counts[s]}</p>
          </button>
        ))}
      </div>
      <Card className="py-4">
        <CardContent className="flex flex-col gap-3 px-4 lg:flex-row lg:items-end">
          <Field id="f-q" label="Search" className="flex-1">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
              <Input id="f-q" className="pl-8" value={filter.query} onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))} placeholder="Title, description, reference…" />
            </div>
          </Field>
          <Field id="f-status" label="Status">
            <NativeSelect id="f-status" value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value as TaskFilter["status"] }))}>
              <option value="open">All open</option>
              <option value="all">All</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {TASK_STATUS_LABELS[s]}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="f-category" label="Category">
            <NativeSelect id="f-category" value={filter.category} onChange={(e) => setFilter((f) => ({ ...f, category: e.target.value as TaskFilter["category"] }))}>
              <option value="all">All categories</option>
              {WORK_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="f-priority" label="Priority">
            <NativeSelect id="f-priority" value={filter.priority} onChange={(e) => setFilter((f) => ({ ...f, priority: e.target.value as TaskFilter["priority"] }))}>
              <option value="all">All priorities</option>
              {(["critical", "high", "medium", "low"] as const).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Button onClick={() => setEditing("new")}>
            <Plus aria-hidden /> New task
          </Button>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {visible.length} of {state.tasks.length} tasks
      </p>
      {visible.length === 0 ? (
        <EmptyState title="No tasks match these filters" action={<Button onClick={() => setEditing("new")}>Create a task</Button>} />
      ) : (
        <ul className="space-y-2">
          {visible.map((t) => (
            <TaskRow key={t.id} task={t} onEdit={setEditing} />
          ))}
        </ul>
      )}
      {editing && <TaskDialog task={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
