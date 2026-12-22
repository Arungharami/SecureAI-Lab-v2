"use client";

import { useState } from "react";
import { downloadText } from "@/components/common/download";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { MODULES } from "@/content/curriculum";
import { COURSE } from "@/content/course-identity";

type Mode = "lectures" | "assignments" | "assessments";
const CHECKLIST = {
  lectures: ["Objectives align with the proposed module", "Demonstration uses synthetic data", "Materials and accessibility reviewed", "Active recall and reflection planned"],
  assignments: ["Deliverable and scope are explicit", "Practice is safe and uses synthetic data", "Rubric and AI-use guidance reviewed", "Official instructions remain in Canvas"],
  assessments: ["Questions align with learning objectives", "Review accessibility and ambiguity", "Define evidence and grading criteria", "Professor reviews before official release"],
};

export function ModulePlanner({ mode }: { mode: Mode }) {
  const [number, setNumber] = useState(1);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState<Record<number, string[]>>({});
  const m = MODULES[number - 1];
  const list = CHECKLIST[mode];
  const completed = checked[number] ?? [];
  const defaultDraft = mode === "lectures" ? ["Learning objectives", ...m.objectives, "Class demonstration", ...m.demonstrations, "Discussion", ...m.researchQuestions] : mode === "assignments" ? ["Practice tasks", ...m.exercises, "Expected evidence: explanation, reproducible observations and limitations.", "Graduate extension", m.graduateExtension] : ["Outcomes to assess", ...m.objectives, "Use short concept explanations and defensive design scenarios. Review a rubric before publishing.", "Sample practice prompts", ...m.knowledgeChecks.map(q => q.question)];
  const draft = drafts[number] ?? defaultDraft.join("\n");
  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-card p-4">
        <Label htmlFor="planning-module">Proposed module</Label>
        <NativeSelect id="planning-module" className="mt-2 w-full max-w-lg" value={number} onChange={e => setNumber(Number(e.target.value))}>{MODULES.map(item => <option key={item.number} value={item.number}>{item.number}. {item.title}</option>)}</NativeSelect>
        <p className="mt-3 text-sm text-muted-foreground">{m.summary}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Editable planning draft</CardTitle><CardDescription>Session-only draft; export explicitly to save. No grades, submissions or official course materials.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Label htmlFor="planning-draft">Draft content</Label>
            <Textarea id="planning-draft" className="min-h-64" value={draft} maxLength={12000} onChange={e => { const value = e.target.value; setDrafts(d => ({ ...d, [number]: value })); }} />
            <Button onClick={() => downloadText("proposed-" + mode + "-module-" + number + ".md", "# " + COURSE.codes + " — " + mode + "\nModule " + number + ": " + m.title + "\n\nPROPOSED — pending professor approval\n\n" + draft + "\n\nReview checklist:\n" + list.map(item => "- [" + (completed.includes(item) ? "x" : " ") + "] " + item).join("\n"))}>Export draft</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Readiness checklist</CardTitle><CardDescription>Self-review only, not an academic approval.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p aria-live="polite" className="text-sm font-medium">{completed.length} of {list.length} reviewed</p>
            {list.map(item => <label key={item} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-current" checked={completed.includes(item)} onChange={e => { const selected = e.target.checked; setChecked(prev => ({ ...prev, [number]: selected ? [...(prev[number] ?? []), item] : (prev[number] ?? []).filter(x => x !== item) })); }} />{item}</label>)}
            <p className="border-t pt-3 text-xs text-muted-foreground">The instructor determines official outcomes, assignments and assessment policy.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
