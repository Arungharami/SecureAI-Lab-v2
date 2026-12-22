"use client";

import { ArrowRight, BookOpen, Brain, ClipboardList, ExternalLink, FlaskConical, LifeBuoy, Milestone, Plus, Trash } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ModuleStudyKit } from "./module-study-kit";
import { StatCard } from "@/components/common/stat-card";
import { LoadingState, Notice } from "@/components/common/states";
import { KnowledgeCheckItem } from "@/components/learning/knowledge-check";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { CURRICULUM_STATUS, MODULES } from "@/content/curriculum";
import { COURSE } from "@/content/course-identity";
import { STUDY_RESOURCES } from "@/content/study-resources";
import { LABS } from "@/content/labs";
import { newId } from "@/lib/local-store";
import { studentStore, useStudentState } from "@/lib/student/store";

const ALL_CHECKS = MODULES.flatMap((m) => m.knowledgeChecks.map((c) => ({ ...c, module: m.number })));
const FUNCTIONAL_LABS = ["secure-coding", "prompt-injection", "agent-security"];

export function PathwayToggle() {
  const [s] = useStudentState();
  if (!s) return null;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Label htmlFor="pathway" className="text-sm">
        Pathway
      </Label>
      <NativeSelect id="pathway" className="w-full max-w-64" value={s.pathway} onChange={(e) => studentStore.set((x) => ({ ...x, pathway: e.target.value as typeof x.pathway }))}>
        <option value="undergraduate">Undergraduate (CAI 4742) — proposed</option>
        <option value="graduate">Graduate (COT 5930) — proposed</option>
      </NativeSelect>
    </div>
  );
}

export function StudentDashboard() {
  const [s] = useStudentState();
  if (!s) return <LoadingState label="Loading progress…" />;
  const answered = Object.keys(s.quiz).length;
  const correct = Object.values(s.quiz).filter((q) => q.correct).length;
  const labsDone = FUNCTIONAL_LABS.filter((l) => s.labs[l]?.completedAt).length;
  const msDone = MODULES.filter(m => s.weeklyMilestones?.[m.slug]).length;
  const next = MODULES.find((m) => !s.weeklyMilestones?.[m.slug] || m.knowledgeChecks.some((c) => !s.quiz[c.id]?.correct));
  const milestonePct = Math.round(msDone * 100 / MODULES.length);

  return (
    <div className="space-y-6">
      <section aria-label="Course information" className="overflow-hidden rounded-xl border border-[#003366] bg-[#003366] text-white shadow-sm">
        <div className="grid gap-6 border-t-4 border-[#cc0000] p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] lg:items-center">
          <div className="space-y-2">
            <p className="text-sm font-medium text-blue-100">{COURSE.codes} · {COURSE.semester}</p>
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{COURSE.title}</h2>
            <p className="text-sm text-blue-100">{COURSE.university} · {COURSE.department}</p>
            <p className="text-sm">Course instructor: <a href={COURSE.instructor.url} className="font-semibold underline underline-offset-4">{COURSE.instructor.name}</a></p>
          </div>
          <div className="space-y-3 rounded-lg border border-white/30 bg-white/10 p-4">
            <p className="text-sm font-semibold">Official coursework</p>
            <p className="text-sm text-blue-100">Check Canvas for the syllabus, announcements, deadlines and grades.</p>
            <a href={COURSE.canvas} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#003366] hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Official Canvas <ExternalLink className="size-4" aria-hidden /></a>
          </div>
        </div>
      </section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Notice title={CURRICULUM_STATUS} className="flex-1">This learning plan complements the official syllabus; it does not replace it.</Notice>
        <PathwayToggle />
      </div>
      <section aria-label="Course shortcuts" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { href: "/student/modules", label: "Course modules", detail: "Explore the 16-module roadmap", icon: BookOpen },
          { href: "/student/assignments", label: "Practice assignments", detail: "Plan ungraded homework", icon: ClipboardList },
          { href: "/student/practice", label: "Knowledge checks", detail: "Review concepts and feedback", icon: Brain },
          { href: "/student/resources", label: "Learning resources", detail: "References and responsible AI", icon: LifeBuoy },
        ].map(({ href, label, detail, icon: Icon }) => (
          <Link key={href} href={href} className="flex min-w-0 items-start gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
            <div className="min-w-0"><p className="font-semibold">{label}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>
          </Link>
        ))}
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Knowledge checks" value={`${correct} / ${ALL_CHECKS.length}`} hint={`${answered} attempted`} icon={Brain} tone="brand" />
        <StatCard label="Labs completed" value={`${labsDone} / ${FUNCTIONAL_LABS.length}`} hint="Functional labs" icon={FlaskConical} />
        <StatCard label="Weekly milestones" value={`${msDone} / ${MODULES.length}`} icon={Milestone} />
        <StatCard label="Pathway" value={s.pathway === "graduate" ? "Graduate" : "Undergraduate"} hint="Proposed, pending approval" />
      </div>
      <section aria-label="Personal milestone progress" className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-semibold">Personal milestone progress</h2><span className="text-sm tabular-nums text-muted-foreground">{msDone} of {MODULES.length} · {milestonePct}%</span></div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Weekly practice milestones" aria-valuenow={milestonePct} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-brand" style={{ width: `${milestonePct}%` }} /></div>
        <p className="mt-2 text-xs text-muted-foreground">Saved in this browser. This is not an academic grade.</p>
      </section>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        {next ? <Card>
          <CardHeader>
            <CardDescription>Continue learning</CardDescription>
            <CardTitle>
              Module {String(next.number).padStart(2, "0")}: {next.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{next.summary}</p>
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Objectives</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {next.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
            {s.pathway === "graduate" && (
              <p className="rounded-md border border-info/30 bg-info/5 p-2 text-sm">
                <span className="font-medium">Graduate extension (proposed):</span> {next.graduateExtension}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href={`/student/modules#${next.slug}`}>
                  Open module <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/student/practice?module=${next.number}`}>Practice</Link>
              </Button>
              {next.lab && (
                <Button asChild variant="outline">
                  <Link href={next.lab}>Related lab</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card> : <Card><CardHeader><CardTitle>Roadmap complete</CardTitle><CardDescription>All personal milestones and knowledge checks are complete.</CardDescription></CardHeader><CardContent><Button asChild><Link href="/student/modules">Review course modules</Link></Button></CardContent></Card>}
        <Card>
          <CardHeader>
            <CardTitle>Your responsibilities</CardTitle>
            <CardDescription>Proposed, pending professor confirmation</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1.5 text-sm">
              {["Attend lectures and complete readings", "Participate in labs and document experiments", "Submit work on time through Canvas", "Do your own graded work", "Use AI responsibly and cite it where required", "Follow cybersecurity ethics"].map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function StudentAssignmentsView() {
  const [s] = useStudentState();
  const [filter, setFilter] = useState<"all" | "open" | "completed">("all");
  if (!s) return <LoadingState label="Loading practice planner…" />;
  const completed = MODULES.filter((m) => s.weeklyMilestones?.[m.slug]).length;
  const visible = MODULES.filter((m) => filter === "all" || (filter === "completed" ? !!s.weeklyMilestones?.[m.slug] : !s.weeklyMilestones?.[m.slug]));
  return (
    <div className="space-y-6">
      <Card className="border-t-4 border-t-[#cc0000]">
        <CardHeader>
          <CardTitle>Official assignments</CardTitle>
          <CardDescription>Use Canvas to view official instructions, due dates, submission status and grades. No graded work is submitted or stored here.</CardDescription>
        </CardHeader>
        <CardContent><Button asChild><a href={COURSE.canvas}>Official Canvas <ExternalLink aria-hidden /></a></Button></CardContent>
      </Card>
      <Notice title="Optional homework practice (ungraded)">These module activities are suggested learning exercises, not professor-assigned work. Completion is stored only in this browser.</Notice>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-lg font-semibold">Personal practice planner</h2><p className="text-sm text-muted-foreground">{completed} of {MODULES.length} milestones complete</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <PathwayToggle />
          <div className="space-y-1">
            <Label htmlFor="practice-filter">Filter milestones</Label>
            <NativeSelect id="practice-filter" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">All modules</option><option value="open">To do</option><option value="completed">Completed</option>
            </NativeSelect>
          </div>
        </div>
      </div>
      {visible.length === 0 ? <p className="rounded-lg border bg-card p-5 text-sm text-muted-foreground">No modules match this filter.</p> : (
        <ol className="grid gap-4 xl:grid-cols-2">
          {visible.map((m) => (
            <li key={m.slug}>
              <Card className="h-full">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardDescription>Module {String(m.number).padStart(2, "0")}</CardDescription>
                    <ToneBadge tone={s.weeklyMilestones?.[m.slug] ? "success" : "neutral"}>{s.weeklyMilestones?.[m.slug] ? "Complete" : "To do"}</ToneBadge>
                  </div>
                  <CardTitle>{m.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{m.exercises.map((exercise) => <li key={exercise}>{exercise}</li>)}</ul>
                  {s.pathway === "graduate" && <p className="rounded-md border bg-muted/40 p-3 text-sm"><strong>Graduate extension:</strong> {m.graduateExtension}</p>}
                  <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                    <p className="text-sm"><strong>Milestone:</strong> {STUDY_RESOURCES[m.number - 1].milestone}</p>
                    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                      <input type="checkbox" className="size-4 shrink-0 accent-[#003366] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" aria-label={`Complete module ${m.number} practice milestone`} checked={!!s.weeklyMilestones?.[m.slug]} onChange={(e) => { const checked = e.target.checked; studentStore.set((x) => ({ ...x, weeklyMilestones: { ...x.weeklyMilestones, [m.slug]: checked } })); }} />
                      Mark personal milestone complete
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline"><Link href={`/student/modules#${m.slug}`}>Open module</Link></Button>
                    <Button asChild size="sm" variant="outline"><Link href={`/student/practice?module=${m.number}`}>Practice quiz</Link></Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function ModulesView() {
  const [s] = useStudentState();
  const grad = s?.pathway === "graduate";
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Notice title={CURRICULUM_STATUS} className="flex-1">
          No official dates, exams, grading policies or textbooks are listed here.
        </Notice>
        <PathwayToggle />
      </div>
      <ol className="space-y-3">
        {MODULES.map((m) => {
          const done = s ? m.knowledgeChecks.filter((c) => s.quiz[c.id]?.correct).length : 0;
          return (
            <li key={m.slug} id={m.slug} className="scroll-mt-20">
              <details className="group rounded-xl border bg-card open:shadow-sm">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">Module {String(m.number).padStart(2, "0")}</p>
                    <p className="font-medium">{m.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {m.lab && <ToneBadge tone="brand">Lab</ToneBadge>}
                    <ToneBadge tone={done === m.knowledgeChecks.length ? "success" : "neutral"}>
                      {done}/{m.knowledgeChecks.length} checks
                    </ToneBadge>
                    <ArrowRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
                  </div>
                </summary>
                <div className="grid min-w-0 gap-5 border-t p-4 md:grid-cols-2">
                  <section>
                    <h3 className="mb-1 text-sm font-semibold">Learning objectives</h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{m.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
                    <h3 className="mt-4 mb-1 text-sm font-semibold">Prerequisites</h3>
                    <p className="text-sm text-muted-foreground">{m.prerequisites.join("; ")}</p>
                    <h3 className="mt-4 mb-1 text-sm font-semibold">Key concepts</h3>
                    <dl className="space-y-1.5 text-sm">
                      {m.concepts.map((c) => (
                        <div key={c.term}>
                          <dt className="font-medium">{c.term}</dt>
                          <dd className="text-muted-foreground">{c.explanation}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                  <section>
                    <h3 className="mb-1 text-sm font-semibold">Demonstration</h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{m.demonstrations.map((o) => <li key={o}>{o}</li>)}</ul>
                    <h3 className="mt-4 mb-1 text-sm font-semibold">Homework practice (ungraded)</h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{m.exercises.map((o) => <li key={o}>{o}</li>)}</ul>
                    <h3 className="mt-4 mb-1 text-sm font-semibold">Research question</h3>
                    <p className="text-sm text-muted-foreground">{m.researchQuestions.join(" ")}</p>
                    <h3 className="mt-4 mb-1 text-sm font-semibold">Reflection</h3>
                    <p className="text-sm text-muted-foreground">{m.reflection}</p>
                    {grad && (
                      <p className="mt-4 rounded-md border border-info/30 bg-info/5 p-2 text-sm">
                        <span className="font-medium">Graduate extension (proposed):</span> {m.graduateExtension}
                      </p>
                    )}
                    {m.readings.length > 0 && (
                      <p className="mt-4 text-sm">
                        <Link href={`/research/library?ids=${m.readings.join(",")}`} className="font-medium text-brand underline-offset-2 hover:underline">
                          {m.readings.length} reading reference{m.readings.length > 1 ? "s" : ""} in the library
                        </Link>
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/student/practice?module=${m.number}`}>Knowledge check</Link>
                      </Button>
                      {m.lab && (
                        <Button asChild size="sm" variant="outline">
                          <Link href={m.lab}>Open lab</Link>
                        </Button>
                      )}
                    </div>
                  </section>
                </div>
                <ModuleStudyKit module={m} />
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PracticeView({ initialModule }: { initialModule: number | null }) {
  const [module, setModule] = useState<number | "all">(initialModule ?? "all");
  const checks = module === "all" ? ALL_CHECKS : ALL_CHECKS.filter((c) => c.module === module);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field id="pm" label="Module">
          <NativeSelect id="pm" className="w-full max-w-80" value={module} onChange={(e) => setModule(e.target.value === "all" ? "all" : Number(e.target.value))}>
            <option value="all">All modules ({ALL_CHECKS.length} questions)</option>
            {MODULES.map((m) => (
              <option key={m.number} value={m.number}>
                {String(m.number).padStart(2, "0")} {m.title}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <p className="pb-1 text-sm text-muted-foreground">Results are saved in this browser only and are not graded.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {checks.map((c, i) => (
          <KnowledgeCheckItem key={c.id} check={c} index={i} />
        ))}
      </div>
    </div>
  );
}

export function ProgressView() {
  const [s] = useStudentState();
  if (!s) return <LoadingState label="Loading progress…" />;
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Knowledge checks by module</CardTitle>
          <CardDescription>Stored only in this browser. Not visible to anyone else and not a grade.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {MODULES.map((m) => {
              const total = m.knowledgeChecks.length;
              const correct = m.knowledgeChecks.filter((c) => s.quiz[c.id]?.correct).length;
              const pct = Math.round((correct / total) * 100);
              return (
                <li key={m.slug} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[16rem_1fr_auto]">
                  <span className="truncate">
                    {String(m.number).padStart(2, "0")} {m.title}
                  </span>
                  <div className="order-3 col-span-2 h-2 overflow-hidden rounded-full bg-muted sm:order-none sm:col-span-1" role="progressbar" aria-label={`Module ${m.number} progress`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tabular-nums text-muted-foreground">
                    {correct}/{total}
                  </span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Laboratories</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {LABS.filter((l) => FUNCTIONAL_LABS.includes(l.slug)).map((l) => (
              <li key={l.slug} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/labs/${l.slug}`} className="hover:underline">
                  Lab {String(l.number).padStart(2, "0")} {l.title}
                </Link>
                <ToneBadge tone={s.labs[l.slug]?.completedAt ? "success" : s.labs[l.slug] ? "info" : "neutral"}>
                  {s.labs[l.slug]?.completedAt ? "Completed" : s.labs[l.slug] ? "Started" : "Not started"}
                </ToneBadge>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">A lab counts as completed when you reach its goal state (all tests pass, zero attack success, or no harmful agent actions).</p>
        </CardContent>
      </Card>
      <Button
        variant="outline"
        onClick={() => {
          if (window.confirm("Clear all saved quiz, lab, flashcard and weekly milestone progress in this browser?")) studentStore.set((x) => ({ ...x, quiz: {}, labs: {}, review: {}, weeklyMilestones: {} }));
        }}
      >
        <Trash aria-hidden /> Clear my progress
      </Button>
    </div>
  );
}

export function MilestonesView() {
  const [s] = useStudentState();
  const [title, setTitle] = useState("");
  if (!s) return <LoadingState label="Loading milestones…" />;
  const set = studentStore.set;
  return (
    <div className="space-y-5">
      <Notice title="Personal planning aid">Milestone names follow the proposed capstone structure. Official milestones and deadlines come from the professor and Canvas.</Notice>
      <ol className="space-y-3">
        {s.milestones.map((m, i) => (
          <li key={m.id} className="rounded-lg border bg-card p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Checkbox id={`ms-${m.id}`} checked={m.done} onCheckedChange={(v) => set((x) => ({ ...x, milestones: x.milestones.map((y) => (y.id === m.id ? { ...y, done: v === true } : y)) }))} />
                <Label htmlFor={`ms-${m.id}`} className={m.done ? "text-muted-foreground line-through" : ""}>
                  {i + 1}. {m.title}
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor={`ms-due-${m.id}`} className="text-xs text-muted-foreground">
                  My target date
                </Label>
                <Input id={`ms-due-${m.id}`} type="date" className="h-7 w-40 text-xs" value={m.due ?? ""} onChange={(e) => set((x) => ({ ...x, milestones: x.milestones.map((y) => (y.id === m.id ? { ...y, due: e.target.value || null } : y)) }))} />
                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${m.title}`} onClick={() => set((x) => ({ ...x, milestones: x.milestones.filter((y) => y.id !== m.id) }))}>
                  <Trash aria-hidden />
                </Button>
              </div>
            </div>
            <Label htmlFor={`ms-notes-${m.id}`} className="sr-only">
              Notes for {m.title}
            </Label>
            <Input id={`ms-notes-${m.id}`} className="mt-2 h-7 text-xs" placeholder="Notes or link to your repository" value={m.notes} maxLength={2000} onChange={(e) => set((x) => ({ ...x, milestones: x.milestones.map((y) => (y.id === m.id ? { ...y, notes: e.target.value } : y)) }))} />
          </li>
        ))}
      </ol>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          set((x) => ({ ...x, milestones: [...x.milestones, { id: newId("ms"), title: title.trim().slice(0, 160), due: null, done: false, notes: "" }] }));
          setTitle("");
        }}
      >
        <Label htmlFor="ms-new" className="sr-only">
          New milestone
        </Label>
        <Input id="ms-new" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="Add a milestone" />
        <Button type="submit" variant="outline">
          <Plus aria-hidden /> Add
        </Button>
      </form>
    </div>
  );
}
