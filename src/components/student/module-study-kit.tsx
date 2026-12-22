"use client";

import { useState } from "react";
import { BookOpen, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STUDY_RESOURCES } from "@/content/study-resources";
import type { LearningModule } from "@/content/curriculum";
import { studentStore, useStudentState } from "@/lib/student/store";
import { nextReview } from "@/lib/student/review";

export function ModuleStudyKit({ module: m }: { module: LearningModule }) {
  const [state] = useStudentState();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState(0);
  const resource = STUDY_RESOURCES[m.number - 1];
  const concept = m.concepts[index];
  const key = m.slug + ":" + index;
  const review = state?.review?.[key];
  const steps = [
    { title: "Understand", description: m.summary },
    { title: "Observe", description: m.demonstrations[0] ?? m.summary },
    { title: "Apply", description: m.exercises[0] ?? resource.milestone },
  ];
  function rate(remembered: boolean) {
    studentStore.set(s => ({ ...s, review: { ...s.review, [key]: nextReview(s.review?.[key], remembered, new Date()) } }));
    setRevealed(false);
  }
  function move(offset: number) {
    setIndex(i => (i + offset + m.concepts.length) % m.concepts.length);
    setRevealed(false);
  }
  return (
    <div className="space-y-4 border-t bg-muted/20 p-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-4">
          <h3 className="flex items-center gap-2 font-semibold"><BookOpen className="size-4 text-brand" aria-hidden /> Active recall flashcards</h3>
          <p className="mt-1 text-xs text-muted-foreground">Recall the definition before revealing it. Rate your recall to schedule another review.</p>
          <div className="mt-4 min-h-28 rounded-lg bg-accent p-4 text-accent-foreground">
            <p className="text-xs">Card {index + 1} of {m.concepts.length}</p>
            <p className="mt-2 text-lg font-semibold">{concept.term}</p>
            {revealed && <p className="mt-2 text-sm">{concept.explanation}</p>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => move(-1)}>Previous</Button>
            <Button size="sm" onClick={() => setRevealed(r => !r)}>{revealed ? "Hide answer" : "Reveal answer"}</Button>
            <Button size="sm" variant="outline" onClick={() => move(1)}>Next card</Button>
          </div>
          {revealed && <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!state} onClick={() => rate(false)}>Review again</Button><Button size="sm" disabled={!state} onClick={() => rate(true)}>Remembered</Button></div>}
          <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">{review ? "Next review (UTC): " + review.due : "No review scheduled yet."}</p>
        </section>
        <section className="rounded-xl border bg-card p-4">
          <h3 className="font-semibold">Concept walkthrough</h3>
          <p className="mt-1 text-xs text-muted-foreground">Choose a stage to explore the learning sequence.</p>
          <ol className="my-4 grid grid-cols-3 gap-1">
            {steps.map((item, i) => <li key={item.title}><button type="button" aria-pressed={step === i} className={"w-full rounded-md border px-1 py-3 text-xs font-medium " + (step === i ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")} onClick={() => setStep(i)}>{item.title}</button></li>)}
          </ol>
          <div aria-live="polite" className="min-h-24 rounded-lg border p-3 text-sm"><p className="font-medium">{steps[step].title}</p><p className="mt-1 text-muted-foreground">{steps[step].description}</p></div>
          <div className="mt-4"><h4 className="flex items-center gap-2 text-sm font-semibold"><PlayCircle className="size-4 text-brand" aria-hidden /> Optional video learning</h4><p className="mt-1 text-xs text-muted-foreground">Focus: {resource.focus}. Choose relevant introductory material from the provider; duration varies.</p><a className="mt-2 inline-block text-sm text-brand underline underline-offset-4" href={resource.url}>{resource.publisher}</a></div>
        </section>
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h3 className="font-semibold">Weekly practice milestone</h3>
        <p className="mt-2 text-sm text-muted-foreground">{resource.milestone}</p>
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-current" disabled={!state} checked={!!state?.weeklyMilestones?.[m.slug]} onChange={e => { const checked = e.target.checked; studentStore.set(s => ({ ...s, weeklyMilestones: { ...s.weeklyMilestones, [m.slug]: checked } })); }} /> Mark personal milestone complete</label>
        <p className="mt-2 text-xs text-muted-foreground">Optional, ungraded practice. Progress stays in this browser; official assignments are in Canvas.</p>
      </section>
    </div>
  );
}
