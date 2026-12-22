"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LAB_REVIEWS } from "@/content/lab-reviews";

export function LabDesignReview({ slug }: { slug: string }) {
  const [defended, setDefended] = useState(false);
  const scenario = LAB_REVIEWS[slug];
  if (!scenario) return null;
  return (
    <Card className="mt-5 max-w-3xl">
      <CardHeader><CardTitle>Interactive design review</CardTitle><CardDescription>Proposed conceptual activity, not an executable simulation or measured experiment.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm">{scenario.scenario}</p>
        <ol className="grid gap-2 sm:grid-cols-4" aria-label="Architecture stages">{scenario.stages.map((stage, index) => <li key={stage} className={"rounded-lg border p-3 text-sm " + (defended && index === 1 ? "border-brand bg-accent text-accent-foreground" : "bg-muted/40")}><span className="block text-xs text-muted-foreground">Stage {index + 1}</span>{stage}</li>)}</ol>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-4 shrink-0 accent-current" checked={defended} onChange={e => setDefended(e.target.checked)} />{scenario.control}</label>
        <div aria-live="polite" className="rounded-lg border bg-muted/30 p-4 text-sm"><p className="font-semibold">{defended ? "With proposed control" : "Without proposed control"}</p><p className="mt-2">{defended ? scenario.improved : scenario.unsafe}</p><p className="mt-3 text-muted-foreground"><strong>Evaluation plan:</strong> {scenario.measure}</p></div>
        <Button variant="outline" onClick={() => setDefended(false)}>Reset design review</Button>
      </CardContent>
    </Card>
  );
}
