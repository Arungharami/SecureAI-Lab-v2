"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadText } from "@/components/common/download";
import { CLASSROOM_LABS } from "@/content/classroom-labs";

export function ClassroomLabsView() {
  const [presentation, setPresentation] = useState(false);

  useEffect(() => {
    if (!presentation) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPresentation(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentation]);

  function exportStarter(lab: (typeof CLASSROOM_LABS)[number]) {
    const markdown = `# Lab ${String(lab.number).padStart(2, "0")} — ${lab.title}

## Learning objectives
${lab.objectives.map((item) => `- ${item}`).join("\n")}

## Estimated completion time
${lab.time}

## Prerequisites
${lab.prerequisites.map((item) => `- ${item}`).join("\n")}

## Technical background
${lab.background}

## Required tools
${lab.tools.map((item) => `- ${item}`).join("\n")}

## Environment setup
${lab.setup.map((item) => `- ${item}`).join("\n")}

## Guided activity
${lab.activity.map((item, index) => `${index + 1}. ${item}`).join("\n")}

## Expected behavior
${lab.expected}

## Security considerations
${lab.security.map((item) => `- ${item}`).join("\n")}

## Independent challenge
${lab.challenge}

## Graduate research extension
${lab.graduate}

## Submission checklist
- [ ] Recorded configuration
- [ ] Saved execution evidence
- [ ] Explained security result
- [ ] Documented limitations
- [ ] Exported project

## Live inference
${lab.liveRequired ? "This activity may use an authorized live provider." : "No paid API is required."}

This is a proposed supplementary course activity. No official grade or instructor approval is claimed.
`;
    downloadText(`lab-${String(lab.number).padStart(2, "0")}-starter.md`, markdown, "text/markdown");
  }

  return (
    <div className={presentation ? "fixed inset-0 z-50 overflow-y-auto bg-background p-6" : ""} aria-label={presentation ? "Classroom presentation mode" : undefined}>
      <PageHeader href="/labs/course-package" description="Eight proposed supplementary laboratories with guided activities, no-paid-API paths and graduate extensions." />
      <div className="mb-4 flex justify-end">
        <Button type="button" variant="outline" onClick={() => setPresentation((value) => !value)}>
          {presentation ? <Minimize aria-hidden /> : <Maximize aria-hidden />} {presentation ? "Exit classroom mode" : "Classroom presentation mode"}
        </Button>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {CLASSROOM_LABS.map((lab) => (
          <Card key={lab.number}>
            <CardHeader>
              <CardDescription>Lab {String(lab.number).padStart(2, "0")} · {lab.time} · {lab.liveRequired ? "Live option" : "No paid API required"}</CardDescription>
              <CardTitle className="text-lg">{lab.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Learning objectives</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{lab.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <p className="rounded-md border p-3 text-sm"><strong>Expected:</strong> {lab.expected}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm"><Link href={lab.href}>Open activity</Link></Button>
                <Button type="button" size="sm" variant="outline" onClick={() => exportStarter(lab)}>Download starter</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
