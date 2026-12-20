"use client";

import { ArrowUpRight, Minus, Plus, Trash } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/local-store";
import { sessionsInMonth, summarize, weeklyTotals } from "@/lib/ta/hours";
import { labPrepStatusSchema, type ChecklistStatus, type LabPrepStatus } from "@/lib/ta/schema";
import { addDaysToKey, formatMinutes, formatWeekRange, localDateKey, minutesToHours, monthKey, weekKey } from "@/lib/time";
import { categoryLabel, useTa } from "./workspace";

const WEEKDAYS = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ---------------------------------------------------------------------------
// Lab preparation
// ---------------------------------------------------------------------------

const LAB_STATUS: Record<LabPrepStatus, { label: string; tone: Tone }> = {
  "not-started": { label: "Not started", tone: "neutral" },
  drafting: { label: "Drafting", tone: "info" },
  testing: { label: "Testing", tone: "info" },
  "ready-for-review": { label: "Ready for review", tone: "warning" },
  approved: { label: "Approved by professor", tone: "success" },
};

export function LabPrepView() {
  const { state, set } = useTa();
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {state.labPrep.map((lab) => {
        const done = lab.steps.filter((s) => s.done).length;
        const update = (fn: (l: typeof lab) => typeof lab) => set((s) => ({ ...s, labPrep: s.labPrep.map((l) => (l.labId === lab.labId ? fn(l) : l)) }));
        return (
          <Card key={lab.labId}>
            <CardHeader>
              <CardTitle className="text-base">{lab.title}</CardTitle>
              <CardDescription>
                {done}/{lab.steps.length} steps · <ToneBadge tone={LAB_STATUS[lab.status].tone}>{LAB_STATUS[lab.status].label}</ToneBadge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {lab.steps.map((step) => (
                  <li key={step.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`${lab.labId}-${step.id}`}
                      checked={step.done}
                      onCheckedChange={(v) => update((l) => ({ ...l, steps: l.steps.map((x) => (x.id === step.id ? { ...x, done: v === true } : x)) }))}
                    />
                    <Label htmlFor={`${lab.labId}-${step.id}`} className="font-normal">
                      {step.label}
                    </Label>
                  </li>
                ))}
              </ul>
              <Field id={`${lab.labId}-status`} label="Status" hint="Only the professor can approve. Mark Approved only after written approval.">
                <NativeSelect id={`${lab.labId}-status`} value={lab.status} onChange={(e) => update((l) => ({ ...l, status: labPrepStatusSchema.parse(e.target.value) }))}>
                  {Object.entries(LAB_STATUS).map(([k, v]) => (
                    <option key={k} value={k} disabled={k === "ready-for-review" && done < lab.steps.length - 1}>
                      {v.label}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field id={`${lab.labId}-notes`} label="Notes">
                <Textarea id={`${lab.labId}-notes`} value={lab.notes} maxLength={1000} onChange={(e) => update((l) => ({ ...l, notes: e.target.value }))} />
              </Field>
              <Button asChild variant="outline" size="sm">
                <Link href={`/labs/${lab.labId}`}>
                  Open lab <ArrowUpRight aria-hidden />
                </Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Office hours
// ---------------------------------------------------------------------------

const PREP_CHECKLIST = [
  "Review this week's support topics and deadlines",
  "Check known lab issues and fixes",
  "Prepare worked examples that do not reveal graded solutions",
  "Confirm room or meeting link",
  "Have the escalation path ready (integrity and grade questions go to the professor)",
];

export const FAQ = [
  { q: "Can I use AI tools for assignments?", a: "Follow the professor's syllabus. The proposed default allows AI for explanations and hints, not for producing graded work." },
  { q: "Where are official grades and submissions?", a: "Canvas. SecureAI Lab never stores or changes grades." },
  { q: "My lab environment won't start.", a: "See the troubleshooting guides under Student support. Bring the exact error message to office hours." },
  { q: "Can I get an extension?", a: "Extensions are decided by the professor. The TA can explain the process but cannot grant them." },
];

export function OfficeHoursView() {
  const { state, set } = useTa();
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [topic, setTopic] = useState("");
  const [slot, setSlot] = useState({ weekday: 2, start: "13:00", end: "14:00", location: "" });

  function addTopic(e: React.FormEvent) {
    e.preventDefault();
    const t = topic.trim();
    if (t.length < 2) return;
    set((s) => {
      const existing = s.supportTopics.find((x) => x.topic.toLowerCase() === t.toLowerCase());
      if (existing) return { ...s, supportTopics: s.supportTopics.map((x) => (x.id === existing.id ? { ...x, count: x.count + 1, lastSeen: new Date().toISOString() } : x)) };
      return { ...s, supportTopics: [...s.supportTopics, { id: newId("st"), topic: t, count: 1, lastSeen: new Date().toISOString() }] };
    });
    setTopic("");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
            <CardDescription>Configure after confirming expectations with the professor.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="divide-y">
              {state.officeHours.map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    <span className="font-medium">
                      {WEEKDAYS[h.weekday]} {h.start}–{h.end}
                    </span>
                    <span className="block text-xs text-muted-foreground">{h.location || "Location to be confirmed"}</span>
                  </span>
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove ${WEEKDAYS[h.weekday]} ${h.start} slot`} onClick={() => set((s) => ({ ...s, officeHours: s.officeHours.filter((x) => x.id !== h.id) }))}>
                    <Trash aria-hidden />
                  </Button>
                </li>
              ))}
              {state.officeHours.length === 0 && <li className="py-2 text-sm text-muted-foreground">No slots configured.</li>}
            </ul>
            <form
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (slot.end <= slot.start) return;
                set((s) => ({ ...s, officeHours: [...s.officeHours, { id: newId("oh"), ...slot, location: slot.location.trim() || "To be confirmed" }] }));
              }}
            >
              <Field id="oh-day" label="Day">
                <NativeSelect id="oh-day" value={slot.weekday} onChange={(e) => setSlot({ ...slot, weekday: Number(e.target.value) })}>
                  {WEEKDAYS.slice(1).map((d, i) => (
                    <option key={d} value={i + 1}>
                      {d}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field id="oh-start" label="Start">
                <Input id="oh-start" type="time" value={slot.start} onChange={(e) => setSlot({ ...slot, start: e.target.value })} />
              </Field>
              <Field id="oh-end" label="End" error={slot.end <= slot.start ? "End after start" : null}>
                <Input id="oh-end" type="time" value={slot.end} onChange={(e) => setSlot({ ...slot, end: e.target.value })} />
              </Field>
              <Field id="oh-loc" label="Location">
                <Input id="oh-loc" value={slot.location} maxLength={120} onChange={(e) => setSlot({ ...slot, location: e.target.value })} />
              </Field>
              <Button type="submit" variant="outline" className="col-span-2 sm:col-span-4">
                <Plus aria-hidden /> Add slot
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preparation checklist</CardTitle>
            <CardDescription>Resets each visit.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {PREP_CHECKLIST.map((item, i) => (
                <li key={item} className="flex items-start gap-2">
                  <Checkbox id={`prep-${i}`} checked={!!checked[i]} onCheckedChange={(v) => setChecked({ ...checked, [i]: v === true })} className="mt-0.5" />
                  <Label htmlFor={`prep-${i}`} className="font-normal leading-snug">
                    {item}
                  </Label>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Anonymous support topics</CardTitle>
            <CardDescription>Record topics only. Never record who asked.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={addTopic} className="flex gap-2">
              <Label htmlFor="topic" className="sr-only">
                Topic
              </Label>
              <Input id="topic" value={topic} maxLength={120} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Git merge conflicts" />
              <Button type="submit" variant="outline">
                <Plus aria-hidden /> Add
              </Button>
            </form>
            <ul className="divide-y">
              {[...state.supportTopics].sort((a, b) => b.count - a.count).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>{t.topic}</span>
                  <span className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-xs" aria-label={`Decrease count for ${t.topic}`} onClick={() => set((s) => ({ ...s, supportTopics: s.supportTopics.map((x) => (x.id === t.id ? { ...x, count: Math.max(0, x.count - 1) } : x)) }))}>
                      <Minus aria-hidden />
                    </Button>
                    <span className="w-6 text-center tabular-nums">{t.count}</span>
                    <Button variant="ghost" size="icon-xs" aria-label={`Increase count for ${t.topic}`} onClick={() => set((s) => ({ ...s, supportTopics: s.supportTopics.map((x) => (x.id === t.id ? { ...x, count: x.count + 1, lastSeen: new Date().toISOString() } : x)) }))}>
                      <Plus aria-hidden />
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Frequently asked questions</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <dt className="font-medium">{f.q}</dt>
                  <dd className="text-muted-foreground">{f.a}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grading support (synthetic only)
// ---------------------------------------------------------------------------

const RUBRIC = [
  { criterion: "Threat identification", levels: ["Identifies most relevant threats with STRIDE", "Identifies some threats", "Few or incorrect threats"] },
  { criterion: "Mitigation quality", levels: ["Specific, layered, justified", "Generic but relevant", "Missing or inappropriate"] },
  { criterion: "Evidence and testing", levels: ["Tests demonstrate each control", "Partial testing", "No evidence"] },
  { criterion: "Communication", levels: ["Clear and well structured", "Understandable", "Hard to follow"] },
];

const ERROR_CATEGORIES = ["Trusts client-side validation", "Secrets in source code", "No trust boundary identified", "Mitigation not tested", "Missing citation for AI assistance"];

const TEMPLATES = [
  "Strength: {criterion} is well supported by your evidence. Next step: add a test showing the control blocks the attack.",
  "Your threat list misses a trust boundary between the retrieval step and the model. Revisit Module 09 and identify where untrusted data enters.",
  "Good mitigation choice. Explain why it works and what it does not cover.",
];

const QUEUE_SEED = Array.from({ length: 6 }, (_, i) => ({ id: `SYN-${String(i + 1).padStart(3, "0")}`, status: "queued" as "queued" | "in-review" | "verified" | "escalated" }));

export function GradingView() {
  const [queue, setQueue] = useState(QUEUE_SEED);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const verified = queue.filter((q) => q.status === "verified").length;
  const setStatus = (id: string, status: (typeof QUEUE_SEED)[number]["status"]) => setQueue((q) => q.map((x) => (x.id === id ? { ...x, status } : x)));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Rubric reference (synthetic sample)</CardTitle>
            <CardDescription>In real use, only the professor-approved rubric applies.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Criterion</TableHead>
                  <TableHead>Proficient</TableHead>
                  <TableHead className="hidden sm:table-cell">Developing</TableHead>
                  <TableHead className="hidden sm:table-cell">Beginning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RUBRIC.map((r) => (
                  <TableRow key={r.criterion}>
                    <TableCell className="font-medium whitespace-normal">{r.criterion}</TableCell>
                    {r.levels.map((l, i) => (
                      <TableCell key={l} className={`whitespace-normal text-muted-foreground ${i > 0 ? "hidden sm:table-cell" : ""}`}>
                        {l}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Grading checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {["Rubric version confirmed with professor", "Calibrated on two samples", "Feedback anchored to criteria", "Integrity concerns escalated, not decided", "Human verification before any score is recorded in Canvas"].map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <Checkbox id={`gc-${c}`} checked={!!checklist[c]} onCheckedChange={(v) => setChecklist({ ...checklist, [c]: v === true })} className="mt-0.5" />
                  <Label htmlFor={`gc-${c}`} className="font-normal leading-snug">
                    {c}
                  </Label>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Review queue (synthetic identifiers only)</CardTitle>
          <CardDescription>
            {verified} of {queue.length} verified. No real submissions, names or scores are stored. Grades are never sent to Canvas from here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Review progress" aria-valuenow={verified} aria-valuemin={0} aria-valuemax={queue.length}>
            <div className="h-full bg-brand transition-[width]" style={{ width: `${(verified / queue.length) * 100}%` }} />
          </div>
          <ul className="divide-y">
            {queue.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="font-mono">{q.id}</span>
                <ToneBadge tone={q.status === "verified" ? "success" : q.status === "escalated" ? "danger" : q.status === "in-review" ? "info" : "neutral"}>{q.status.replace("-", " ")}</ToneBadge>
                <span className="flex gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => setStatus(q.id, "in-review")} disabled={q.status !== "queued"}>
                    Start review
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setStatus(q.id, "verified")} disabled={q.status !== "in-review"}>
                    Human-verified
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setStatus(q.id, "escalated")} disabled={q.status === "verified" || q.status === "escalated"}>
                    Escalate to professor
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Feedback templates</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              {TEMPLATES.map((t) => (
                <li key={t} className="flex items-start justify-between gap-3 rounded-md border p-3">
                  <span className="text-muted-foreground">{t}</span>
                  <Button size="xs" variant="ghost" onClick={() => navigator.clipboard.writeText(t)}>
                    Copy
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Common error categories</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {ERROR_CATEGORIES.map((c) => (
                <li key={c}>
                  <ToneBadge>{c}</ToneBadge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Student support guides
// ---------------------------------------------------------------------------

export const GUIDES = [
  {
    title: "Python environment won't work",
    steps: ["Run python --version and confirm the expected version.", "Create a fresh environment: python -m venv .venv", "Activate it (Windows: .venv\\Scripts\\activate; macOS/Linux: source .venv/bin/activate).", "Install from the pinned requirements file.", "Make sure your editor uses the .venv interpreter."],
  },
  {
    title: "API key errors (401 / 403)",
    steps: ["Confirm the key is loaded from an environment variable, not hard-coded.", "Check the .env file is in the project root and listed in .gitignore.", "Restart the terminal after changing environment variables.", "If a key was ever committed, revoke and rotate it immediately."],
  },
  {
    title: "Git push rejected",
    steps: ["Run git status to see uncommitted work.", "Pull with rebase: git pull --rebase", "Resolve conflicts, then git rebase --continue.", "Never force-push to a shared branch."],
  },
  {
    title: "Rate limit or quota exceeded",
    steps: ["Wait for the reset window shown in the error.", "Reduce request frequency and add backoff.", "Cache results during development.", "Ask the TA if the course quota seems wrong."],
  },
];

export function StudentSupportView() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {GUIDES.map((g) => (
        <Card key={g.title}>
          <CardHeader>
            <CardTitle className="text-base">{g.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
              {g.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

export function CalendarView() {
  const { state } = useTa();
  const tz = state.settings.timeZone;
  const [week, setWeek] = useState(() => weekKey(new Date(), tz));
  const today = localDateKey(new Date(), tz);
  const days = Array.from({ length: 7 }, (_, i) => addDaysToKey(week, i));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">{formatWeekRange(week)}</h2>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => setWeek(addDaysToKey(week, -7))}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => setWeek(weekKey(new Date(), tz))}>
            This week
          </Button>
          <Button variant="outline" size="sm" onClick={() => setWeek(addDaysToKey(week, 7))}>
            Next
          </Button>
        </div>
      </div>
      <ol className="grid gap-3 md:grid-cols-7">
        {days.map((d, i) => {
          const tasks = state.tasks.filter((t) => t.dueDate === d);
          const oh = state.officeHours.filter((h) => h.weekday === i + 1);
          const mins = state.sessions.filter((s) => s.kind === "ta" && localDateKey(s.start, tz) === d).reduce((a, s) => a + s.minutes, 0);
          return (
            <li key={d} className={`min-h-36 rounded-lg border bg-card p-2.5 ${d === today ? "border-brand ring-1 ring-brand" : ""}`} aria-current={d === today ? "date" : undefined}>
              <p className="text-xs font-medium text-muted-foreground">
                {WEEKDAYS[i + 1]} {d.slice(5)}
              </p>
              {mins > 0 && <p className="text-xs tabular-nums text-brand">{formatMinutes(mins)} logged</p>}
              <ul className="mt-2 space-y-1">
                {oh.map((h) => (
                  <li key={h.id} className="rounded bg-info/10 px-1.5 py-0.5 text-xs text-info">
                    Office hours {h.start}
                  </li>
                ))}
                {tasks.map((t) => (
                  <li key={t.id} className={`rounded px-1.5 py-0.5 text-xs ${t.status === "completed" ? "bg-muted text-muted-foreground line-through" : "bg-warning/10"}`}>
                    {t.title}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TA resources: onboarding checklist
// ---------------------------------------------------------------------------

const CHECK_TONE: Record<ChecklistStatus, Tone> = { pending: "warning", confirmed: "success", "not-applicable": "neutral" };

export function OnboardingChecklist() {
  const { state, set } = useTa();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pre-semester onboarding checklist</CardTitle>
        <CardDescription>Every item starts Pending. Mark Confirmed only after the professor has actually confirmed it.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {state.onboarding.map((item) => (
            <li key={item.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <Label htmlFor={`ob-note-${item.id}`} className="sr-only">
                  Note for {item.label}
                </Label>
                <Input
                  id={`ob-note-${item.id}`}
                  className="mt-1.5 h-7 text-xs"
                  placeholder="Note (e.g. confirmed in meeting on …)"
                  value={item.note}
                  maxLength={500}
                  onChange={(e) => set((s) => ({ ...s, onboarding: s.onboarding.map((o) => (o.id === item.id ? { ...o, note: e.target.value } : o)) }))}
                />
              </div>
              <div className="flex items-center gap-2">
                <ToneBadge tone={CHECK_TONE[item.status]}>{item.status.replace("-", " ")}</ToneBadge>
                <Label htmlFor={`ob-${item.id}`} className="sr-only">
                  Status for {item.label}
                </Label>
                <NativeSelect
                  id={`ob-${item.id}`}
                  className="w-36"
                  value={item.status}
                  onChange={(e) =>
                    set((s) => ({
                      ...s,
                      onboarding: s.onboarding.map((o) => (o.id === item.id ? { ...o, status: e.target.value as ChecklistStatus, updatedAt: new Date().toISOString() } : o)),
                    }))
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="not-applicable">Not applicable</option>
                </NativeSelect>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Semester review: monthly and weekly trends
// ---------------------------------------------------------------------------

export function SemesterReviewView() {
  const { state } = useTa();
  const tz = state.settings.timeZone;
  const weeks = weeklyTotals(state.sessions, tz);
  const months = useMemo(() => [...new Set(state.sessions.map((s) => monthKey(s.start, tz)))].sort().reverse(), [state.sessions, tz]);
  const completed = state.tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly summaries</CardTitle>
            <CardDescription>Allocation scaled by weeks with activity.</CardDescription>
          </CardHeader>
          <CardContent>
            {months.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sessions recorded yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">TA hours</TableHead>
                    <TableHead className="text-right">Development</TableHead>
                    <TableHead>Top category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {months.map((m) => {
                    const ss = sessionsInMonth(state.sessions, m, tz);
                    const sum = summarize(ss, state.settings.allocation, state.settings.weeklyAllocationHours);
                    const top = [...sum.byCategory].sort((a, b) => b.actualMinutes - a.actualMinutes)[0];
                    return (
                      <TableRow key={m}>
                        <TableCell>{m}</TableCell>
                        <TableCell className="text-right tabular-nums">{minutesToHours(sum.taMinutes)}</TableCell>
                        <TableCell className="text-right tabular-nums">{minutesToHours(sum.developmentMinutes)}</TableCell>
                        <TableCell>{top && top.actualMinutes > 0 ? categoryLabel(top.category) : "—"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Weekly history</CardTitle>
            <CardDescription>{completed} tasks completed overall</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {weeks.map((w) => {
                const pct = Math.round((w.taMinutes / (state.settings.weeklyAllocationHours * 60)) * 100);
                return (
                  <li key={w.week} className="text-sm">
                    <div className="flex justify-between">
                      <span>{formatWeekRange(w.week)}</span>
                      <span className={`tabular-nums ${pct > 100 ? "font-medium text-destructive" : ""}`}>
                        {minutesToHours(w.taMinutes)} h ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={`h-full ${pct > 100 ? "bg-destructive" : pct >= 80 ? "bg-warning" : "bg-brand"}`} style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </li>
                );
              })}
              {weeks.length === 0 && <li className="text-sm text-muted-foreground">No sessions recorded yet.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
