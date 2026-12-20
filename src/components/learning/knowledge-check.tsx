"use client";

import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { KnowledgeCheck as KC } from "@/content/curriculum";
import { studentStore } from "@/lib/student/store";
import { cn } from "cn";

/** Single-question check with immediate, explained feedback. Records the result locally. */
export function KnowledgeCheckItem({ check, index }: { check: KC; index?: number }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const correct = choice === check.answer;
  const name = `kc-${check.id}`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (choice === null) return;
    setSubmitted(true);
    studentStore.set((s) => ({ ...s, quiz: { ...s.quiz, [check.id]: { choice, correct: choice === check.answer, at: new Date().toISOString() } } }));
  }

  return (
    <form onSubmit={submit} className="rounded-lg border p-4" data-testid="knowledge-check">
      <fieldset disabled={submitted}>
        <legend className="mb-3 text-sm font-medium">
          {index !== undefined && <span className="text-muted-foreground">{index + 1}. </span>}
          {check.question}
        </legend>
        <div className="space-y-1.5">
          {check.options.map((opt, i) => (
            <label
              key={opt}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted has-[:checked]:border-brand has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                submitted && i === check.answer && "border-success bg-success/10",
                submitted && i === choice && !correct && "border-destructive bg-destructive/10",
              )}
            >
              <input type="radio" name={name} value={i} checked={choice === i} onChange={() => setChoice(i)} className="mt-0.5 accent-[var(--brand)]" />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {!submitted ? (
          <Button type="submit" size="sm" disabled={choice === null}>
            Check answer
          </Button>
        ) : (
          <>
            <p role="status" className={cn("flex items-center gap-1.5 text-sm font-medium", correct ? "text-success" : "text-destructive")}>
              {correct ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
              {correct ? "Correct" : "Not quite"}
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setSubmitted(false);
                setChoice(null);
              }}
            >
              <RotateCcw aria-hidden /> Try again
            </Button>
          </>
        )}
      </div>
      {submitted && <p className="mt-2 text-sm text-muted-foreground">{check.explanation}</p>}
    </form>
  );
}
