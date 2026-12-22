"use client";

import { ArrowRight, Download, Plus, RotateCcw, Send, Trash } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useMemo, useState } from "react";
import { downloadText } from "@/components/common/download";
import { MarkdownLite } from "@/components/common/markdown-lite";
import { StatCard } from "@/components/common/stat-card";
import { LoadingState, Notice } from "@/components/common/states";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/local-store";
import { APPROVAL_LABELS, nextStatuses, REVIEWER_ONLY, transitionApproval, type ApprovalStatus } from "@/lib/professor/approvals";
import { professorStore, useProfessorState, type ProfessorState } from "@/lib/professor/store";
import { buildWeeklyReport, reportToMarkdown } from "@/lib/ta/report";
import { logAudit } from "@/lib/audit/store";
import { WORK_CATEGORIES } from "@/lib/ta/schema";
import { demoState } from "@/lib/ta/seed";
import { weekKey } from "@/lib/time";

type Setter = (u: ProfessorState | ((p: ProfessorState) => ProfessorState)) => void;
const Ctx = createContext<{ state: ProfessorState; set: Setter } | null>(null);
function useProf() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useProf outside ProfessorWorkspace");
  return c;
}

/** Wraps every professor page: loads demo state and states clearly that this is not real authority. */
export function ProfessorWorkspace({ children }: { children: React.ReactNode }) {
  const [state, set] = useProfessorState();
  if (!state) return <LoadingState />;
  return (
    <Ctx.Provider value={{ state, set }}>
      <Notice tone="warning" title="Demonstration role" className="no-print mb-5">
        This is a demo of the professor workspace using synthetic data stored in your browser. Actions here are not Dr. Cardei&apos;s decisions and carry no academic
        authority. Real approvals happen outside this prototype until an authorized pilot is approved.{" "}
        <button type="button" className="underline" onClick={() => window.confirm("Reset the professor demo data?") && professorStore.reset()}>
          Reset demo
        </button>
      </Notice>
      {children}
    </Ctx.Provider>
  );
}

const APPROVAL_TONE: Record<ApprovalStatus, Tone> = { draft: "neutral", submitted: "warning", "changes-requested": "danger", approved: "success", published: "brand", archived: "neutral" };

// ---------------------------------------------------------------------------

export function ProfessorOverview() {
  const { state } = useProf();
  const pending = state.approvals.filter((a) => a.status === "submitted");
  const report = useMemo(() => buildWeeklyReport(demoState(), weekKey(new Date())), []);
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Awaiting your review" value={pending.length} hint="Submitted items" tone={pending.length ? "warning" : "default"} />
        <StatCard label="Delegated to TA" value={state.delegations.filter((d) => d.status !== "done").length} hint="Open delegations" />
        <StatCard label="TA hours (demo week)" value={`${(report.summary.taMinutes / 60).toFixed(1)} h`} hint={`of ${report.summary.allocationMinutes / 60} h allocated`} tone="brand" />
        <StatCard label="Responsibilities confirmed" value={`${state.raci.filter((r) => r.status === "confirmed").length} / ${state.raci.length}`} hint="Matrix is a proposal" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Approval queue</CardTitle>
              <CardDescription>Materials submitted for review</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/professor/approvals">
                Open <ArrowRight aria-hidden />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {state.approvals.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span className="truncate">{a.title}</span>
                  <ToneBadge tone={APPROVAL_TONE[a.status]}>{APPROVAL_LABELS[a.status]}</ToneBadge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>What the professor decides</CardTitle>
            <CardDescription>Proposed responsibilities, pending confirmation</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
              {["Course objectives and syllabus", "Assessment design and rubrics", "Grading policy and final grades", "Acceptable AI use", "Instructional material approval", "Academic integrity cases", "Grade disputes", "TA delegation and weekly report review"].map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["/professor/planning", "Course planning", "Objectives, responsibilities, decisions"],
          ["/professor/tasks", "Delegate to TA", "Send tasks with estimates"],
          ["/professor/rubrics", "Rubric builder", "Draft and export rubrics"],
          ["/professor/reports", "TA weekly reports", "Review the latest report"],
          ["/professor/lectures", "Weekly lesson plans", "Draft a module lesson plan"],
          ["/professor/assignments", "Assignment planning", "Draft practice deliverables"],
          ["/professor/assessments", "Assessment planning", "Align assessment design with objectives"],
          ["/research", "Research recommendations", "Evidence and reproducible methodology"],
        ].map(([href, t, d]) => (
          <Link key={href} href={href} className="rounded-xl border bg-card p-4 transition-colors hover:border-brand/50">
            <p className="font-medium">{t}</p>
            <p className="text-sm text-muted-foreground">{d}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function ApprovalsView() {
  const { state, set } = useProf();
  const [role, setRole] = useState<"professor" | "ta">("professor");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ProfessorState["approvals"][number]["kind"]>("material");
  const actor = role === "professor" ? { label: "Professor (demo)", isReviewer: true } : { label: "TA (demo)", isReviewer: false };

  function move(id: string, to: ApprovalStatus) {
    try {
      set((s) => ({ ...s, approvals: s.approvals.map((a) => (a.id === id ? transitionApproval(a, to, actor, notes[id] ?? "") : a)) }));
      logAudit("professor-demo", `Approval moved to ${to}`, `${id} by ${actor.label}`);
      setErrors((e) => ({ ...e, [id]: "" }));
      setNotes((n) => ({ ...n, [id]: "" }));
    } catch (err) {
      setErrors((e) => ({ ...e, [id]: err instanceof Error ? err.message : "Not allowed" }));
    }
  }

  return (
    <div className="space-y-5">
      <Card className="py-4">
        <CardContent className="flex flex-col gap-4 px-4 md:flex-row md:items-end md:justify-between">
          <Field id="demo-actor" label="Acting as (demo)" hint="Switching roles here changes nothing on any server. It shows which steps need the reviewer.">
            <NativeSelect id="demo-actor" value={role} onChange={(e) => setRole(e.target.value as "professor" | "ta")} className="w-56">
              <option value="professor">Professor (demo reviewer)</option>
              <option value="ta">TA (demo submitter)</option>
            </NativeSelect>
          </Field>
          <form
            className="flex flex-1 flex-wrap items-end gap-2 md:justify-end"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim().length < 3) return;
              set((s) => ({ ...s, approvals: [{ id: newId("ap"), title: title.trim(), kind, status: "draft", submittedBy: actor.label, history: [] }, ...s.approvals] }));
              setTitle("");
            }}
          >
            <Field id="ap-title" label="New item" className="min-w-56 flex-1">
              <Input id="ap-title" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Lab 05 instructions" />
            </Field>
            <Field id="ap-kind" label="Type">
              <NativeSelect id="ap-kind" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
                {["material", "lab", "rubric", "syllabus", "policy"].map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Button type="submit" variant="outline">
              <Plus aria-hidden /> Add draft
            </Button>
          </form>
        </CardContent>
      </Card>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Lifecycle">
        {(["draft", "submitted", "changes-requested", "approved", "published", "archived"] as const).map((s, i) => (
          <li key={s} className="flex items-center gap-1">
            {i > 0 && <ArrowRight className="size-3" aria-hidden />}
            <ToneBadge tone={APPROVAL_TONE[s]}>{APPROVAL_LABELS[s]}</ToneBadge>
          </li>
        ))}
      </ol>
      <ul className="space-y-3">
        {state.approvals.map((a) => (
          <li key={a.id} className="rounded-lg border bg-card p-4" data-testid="approval-item">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{a.title}</p>
                  <ToneBadge tone={APPROVAL_TONE[a.status]}>{APPROVAL_LABELS[a.status]}</ToneBadge>
                  <ToneBadge>{a.kind}</ToneBadge>
                </div>
                <p className="text-xs text-muted-foreground">Submitted by {a.submittedBy}</p>
                {a.history.length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                    {a.history.map((h, i) => (
                      <li key={i}>
                        {h.at.slice(0, 10)} · {h.actor}: {APPROVAL_LABELS[h.from]} → {APPROVAL_LABELS[h.to]}
                        {h.note && ` — “${h.note}”`}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {nextStatuses(a.status).length > 0 && (
                <div className="flex shrink-0 flex-col gap-2 md:w-72">
                  <Label htmlFor={`note-${a.id}`} className="sr-only">
                    Note for {a.title}
                  </Label>
                  <Input id={`note-${a.id}`} placeholder="Note (required to request changes)" value={notes[a.id] ?? ""} maxLength={300} onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))} />
                  <div className="flex flex-wrap gap-1.5">
                    {nextStatuses(a.status).map((to) => (
                      <Button key={to} size="sm" variant={to === "approved" || to === "published" ? "default" : "outline"} onClick={() => move(a.id, to)} title={REVIEWER_ONLY.includes(to) && role !== "professor" ? "Reviewer only" : undefined}>
                        {to === "submitted" ? "Submit" : to === "changes-requested" ? "Request changes" : to === "approved" ? "Approve (demo)" : to === "published" ? "Publish (demo)" : "Archive"}
                      </Button>
                    ))}
                  </div>
                  {errors[a.id] && (
                    <p role="alert" className="text-xs text-destructive">
                      {errors[a.id]}
                    </p>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function DelegationView() {
  const { state, set } = useProf();
  const [form, setForm] = useState({ title: "", category: "lab-prep", due: "", estimate: 60 });
  const openMinutes = state.delegations.filter((d) => d.status !== "done").reduce((a, d) => a + d.estimateMinutes, 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Delegate a task</CardTitle>
          <CardDescription>Demo only. In practice delegation happens through the professor&apos;s own channels; the TA records a reference.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (form.title.trim().length < 3) return;
              set((s) => ({ ...s, delegations: [{ id: newId("dg"), title: form.title.trim(), category: form.category, due: form.due || null, estimateMinutes: form.estimate, status: "sent", createdAt: new Date().toISOString() }, ...s.delegations] }));
              setForm({ ...form, title: "" });
            }}
          >
            <Field id="dg-title" label="Task">
              <Input id="dg-title" value={form.title} maxLength={160} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field id="dg-cat" label="Category">
              <NativeSelect id="dg-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {WORK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="dg-due" label="Due">
                <Input id="dg-due" type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
              </Field>
              <Field id="dg-est" label="Estimate (min)">
                <Input id="dg-est" type="number" min={0} max={2400} step={15} value={form.estimate} onChange={(e) => setForm({ ...form, estimate: Number(e.target.value) })} />
              </Field>
            </div>
            <Button type="submit">
              <Send aria-hidden /> Delegate (demo)
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Delegated tasks</CardTitle>
          <CardDescription>
            Open estimate: {(openMinutes / 60).toFixed(1)} h of the TA&apos;s 10-hour week
            {openMinutes > 600 && <span className="font-medium text-destructive"> · exceeds the weekly allocation</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.delegations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No delegated tasks yet.</p>
          ) : (
            <ul className="divide-y">
              {state.delegations.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {WORK_CATEGORIES.find((c) => c.id === d.category)?.label} · {d.estimateMinutes} min{d.due && ` · due ${d.due}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor={`dg-s-${d.id}`} className="sr-only">
                      Status
                    </Label>
                    <NativeSelect id={`dg-s-${d.id}`} className="h-7 w-36 text-xs" value={d.status} onChange={(e) => set((s) => ({ ...s, delegations: s.delegations.map((x) => (x.id === d.id ? { ...x, status: e.target.value as typeof d.status } : x)) }))}>
                      <option value="sent">Sent</option>
                      <option value="acknowledged">Acknowledged</option>
                      <option value="done">Done</option>
                    </NativeSelect>
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove ${d.title}`} onClick={() => set((s) => ({ ...s, delegations: s.delegations.filter((x) => x.id !== d.id) }))}>
                      <Trash aria-hidden />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function PlanningView() {
  const { state, set } = useProf();
  const [objective, setObjective] = useState("");
  const [decision, setDecision] = useState({ decision: "", context: "" });
  const updateRow = (id: string, key: keyof ProfessorState["raci"][number], value: string) =>
    set((s) => ({ ...s, raci: s.raci.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Course objectives (proposed)</CardTitle>
            <CardDescription>Only the professor-approved syllabus defines official objectives.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2">
              {state.objectives.map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-2 text-sm">
                  <span>{o.text}</span>
                  <button
                    type="button"
                    onClick={() => set((s) => ({ ...s, objectives: s.objectives.map((x) => (x.id === o.id ? { ...x, status: x.status === "approved" ? "proposed" : "approved" } : x)) }))}
                    aria-label={`Toggle status of objective: ${o.text}`}
                  >
                    <ToneBadge tone={o.status === "approved" ? "success" : "warning"}>{o.status === "approved" ? "Approved (demo)" : "Proposed"}</ToneBadge>
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (objective.trim().length < 3) return;
                set((s) => ({ ...s, objectives: [...s.objectives, { id: newId("o"), text: objective.trim(), status: "proposed" }] }));
                setObjective("");
              }}
            >
              <Label htmlFor="obj" className="sr-only">
                New objective
              </Label>
              <Input id="obj" value={objective} maxLength={300} onChange={(e) => setObjective(e.target.value)} placeholder="Add an objective" />
              <Button type="submit" variant="outline">
                <Plus aria-hidden /> Add
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Decision register</CardTitle>
            <CardDescription>Record decisions and their context.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2">
              {state.decisions.map((d) => (
                <li key={d.id} className="rounded-md border p-2.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{d.decision}</p>
                    <ToneBadge tone={d.status === "decided" ? "success" : d.status === "superseded" ? "neutral" : "warning"}>{d.status}</ToneBadge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {d.date} · {d.context}
                  </p>
                </li>
              ))}
            </ul>
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (decision.decision.trim().length < 3) return;
                set((s) => ({ ...s, decisions: [{ id: newId("d"), date: new Date().toISOString().slice(0, 10), decision: decision.decision.trim(), context: decision.context.trim(), status: "proposed" }, ...s.decisions] }));
                setDecision({ decision: "", context: "" });
              }}
            >
              <Field id="dec" label="Decision">
                <Input id="dec" value={decision.decision} maxLength={500} onChange={(e) => setDecision({ ...decision, decision: e.target.value })} />
              </Field>
              <Field id="dec-ctx" label="Context">
                <Textarea id="dec-ctx" value={decision.context} maxLength={1000} onChange={(e) => setDecision({ ...decision, context: e.target.value })} />
              </Field>
              <Button type="submit" variant="outline">
                <Plus aria-hidden /> Record (demo)
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Academic responsibility matrix (RACI) — proposal pending professor confirmation</CardTitle>
          <CardDescription>R = Responsible, A = Accountable, C = Consulted, I = Informed. Every cell is editable.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table className="min-w-[64rem]" data-testid="raci-matrix">
            <TableHeader>
              <TableRow>
                <TableHead>Activity</TableHead>
                <TableHead>R</TableHead>
                <TableHead>A</TableHead>
                <TableHead>C</TableHead>
                <TableHead>I</TableHead>
                <TableHead>Approval</TableHead>
                <TableHead>Evidence</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.raci.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium whitespace-normal">{r.activity}</TableCell>
                  {(["responsible", "accountable", "consulted", "informed", "approval", "evidence"] as const).map((k) => (
                    <TableCell key={k} className="p-1">
                      <Label htmlFor={`${r.id}-${k}`} className="sr-only">
                        {k} for {r.activity}
                      </Label>
                      <Input id={`${r.id}-${k}`} className="h-7 text-xs" value={r[k]} maxLength={160} onChange={(e) => updateRow(r.id, k, e.target.value)} />
                    </TableCell>
                  ))}
                  <TableCell className="p-1">
                    <Label htmlFor={`${r.id}-status`} className="sr-only">
                      Status for {r.activity}
                    </Label>
                    <NativeSelect id={`${r.id}-status`} className="h-7 text-xs" value={r.status} onChange={(e) => updateRow(r.id, "status", e.target.value)}>
                      <option value="proposed">Proposed</option>
                      <option value="confirmed">Confirmed</option>
                    </NativeSelect>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function rubricToMarkdown(r: ProfessorState["rubric"]): string {
  const total = r.criteria.reduce((a, c) => a + c.weight, 0);
  const esc = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
  return [
    `# ${esc(r.title)}`,
    "",
    "_Draft rubric. Requires professor approval before use._",
    "",
    `| Criterion | Weight | ${r.levels.map(esc).join(" | ")} |`,
    `| --- | ---: | ${r.levels.map(() => "---").join(" | ")} |`,
    ...r.criteria.map((c) => `| ${esc(c.name)} | ${c.weight}% | ${r.levels.map((_, i) => esc(c.descriptors[i] ?? "")).join(" | ")} |`),
    "",
    `Total weight: ${total}%${total !== 100 ? " (should be 100%)" : ""}`,
    "",
  ].join("\n");
}

export function RubricBuilder() {
  const { state, set } = useProf();
  const r = state.rubric;
  const total = r.criteria.reduce((a, c) => a + c.weight, 0);
  const upd = (fn: (rb: typeof r) => typeof r) => set((s) => ({ ...s, rubric: fn(s.rubric) }));
  const md = rubricToMarkdown(r);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Field id="rb-title" label="Rubric title" className="flex-1">
            <Input id="rb-title" value={r.title} maxLength={160} onChange={(e) => upd((x) => ({ ...x, title: e.target.value }))} />
          </Field>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => upd((x) => ({ ...x, criteria: [...x.criteria, { id: newId("c"), name: "New criterion", weight: 0, descriptors: x.levels.map(() => "") }] }))}>
              <Plus aria-hidden /> Criterion
            </Button>
            <Button onClick={() => downloadText("rubric-draft.md", md, "text/markdown")}>
              <Download aria-hidden /> Export Markdown
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className={`text-sm ${total === 100 ? "text-success" : "font-medium text-warning"}`} role="status">
            Total weight: {total}% {total !== 100 && "— weights should add up to 100%"}
          </p>
          {r.criteria.map((c, ci) => (
            <fieldset key={c.id} className="rounded-lg border p-3">
              <legend className="px-1 text-sm font-medium">Criterion {ci + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-[1fr_8rem_auto]">
                <Field id={`${c.id}-name`} label="Name">
                  <Input id={`${c.id}-name`} value={c.name} maxLength={120} onChange={(e) => upd((x) => ({ ...x, criteria: x.criteria.map((y) => (y.id === c.id ? { ...y, name: e.target.value } : y)) }))} />
                </Field>
                <Field id={`${c.id}-w`} label="Weight %">
                  <Input id={`${c.id}-w`} type="number" min={0} max={100} value={c.weight} onChange={(e) => upd((x) => ({ ...x, criteria: x.criteria.map((y) => (y.id === c.id ? { ...y, weight: Math.max(0, Math.min(100, Number(e.target.value))) } : y)) }))} />
                </Field>
                <div className="flex items-end">
                  <Button variant="ghost" size="icon" aria-label={`Remove ${c.name}`} onClick={() => upd((x) => ({ ...x, criteria: x.criteria.filter((y) => y.id !== c.id) }))}>
                    <Trash aria-hidden />
                  </Button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 md:grid-cols-4">
                {r.levels.map((level, li) => (
                  <Field key={level + li} id={`${c.id}-l${li}`} label={level}>
                    <Textarea
                      id={`${c.id}-l${li}`}
                      className="min-h-16 text-xs"
                      value={c.descriptors[li] ?? ""}
                      maxLength={400}
                      onChange={(e) => upd((x) => ({ ...x, criteria: x.criteria.map((y) => (y.id === c.id ? { ...y, descriptors: x.levels.map((_, k) => (k === li ? e.target.value : (y.descriptors[k] ?? ""))) } : y)) }))}
                    />
                  </Field>
                ))}
              </div>
            </fieldset>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <MarkdownLite source={md} />
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function ReportViewer() {
  const md = useMemo(() => reportToMarkdown(buildWeeklyReport(demoState(), weekKey(new Date())), "Teaching Assistant (demo)"), []);
  return (
    <div className="space-y-4">
      <Notice title="Sample report">
        Generated from synthetic demo data to show what the professor would receive. In practice the TA shares a reviewed report through an approved channel; this
        app does not transmit reports. <RotateCcw className="inline size-3" aria-hidden /> Regenerates on each visit.
      </Notice>
      <Card>
        <CardContent>
          <MarkdownLite source={md} />
        </CardContent>
      </Card>
    </div>
  );
}
