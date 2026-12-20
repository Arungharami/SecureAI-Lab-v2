import type { Metadata } from "next";
import { Notice } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { PathwayToggle } from "@/components/student/student-views";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Learning pathways" };

const PATHWAYS = [
  {
    code: "CAI 4742",
    title: "Undergraduate pathway (proposed)",
    focus: ["Fundamental concepts", "Guided experiments in the labs", "Practical programming", "Structured security exercises"],
    flow: ["Concept explanation", "Guided lab walkthrough", "Practice exercise", "Knowledge check", "Reflection"],
  },
  {
    code: "COT 5930",
    title: "Graduate pathway (proposed)",
    focus: ["Advanced security engineering", "Research paper analysis", "Experimental methodology", "Comparative evaluation", "Reproducible research", "Technical reporting"],
    flow: ["Concept and paper reading", "Lab as an experiment with a hypothesis", "Comparative evaluation", "Reproducibility checklist", "Short technical write-up"],
  },
];

export default function Page() {
  return (
    <>
      <PageHeader href="/student/learning" />
      <Notice tone="warning" title="Proposal pending professor approval" className="mb-6">
        These pathways describe a possible learning emphasis only. They do not define official coursework, grading or differences between the courses. Actual requirements are set by Dr. Cardei in the syllabus.
      </Notice>
      <div className="mb-6">
        <PathwayToggle />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {PATHWAYS.map((p) => (
          <Card key={p.code}>
            <CardHeader>
              <CardDescription>{p.code}</CardDescription>
              <CardTitle>{p.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h2 className="mb-1 text-sm font-semibold">Emphasis</h2>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{p.focus.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Weekly learning flow</h2>
                <ol className="flex flex-wrap gap-2 text-xs">
                  {p.flow.map((f, i) => (
                    <li key={f} className="rounded-full border px-2.5 py-1">
                      {i + 1}. {f}
                    </li>
                  ))}
                </ol>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
