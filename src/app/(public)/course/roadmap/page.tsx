import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/common/public-page";
import { Notice } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { CURRICULUM_STATUS, MODULES } from "@/content/curriculum";

export const metadata: Metadata = { title: "Proposed roadmap" };

export default function Page() {
  return (
    <PublicPage href="/course/roadmap">
      <Notice tone="warning" title={CURRICULUM_STATUS}>
        This sequence is a proposal prepared for the instructor&apos;s review. It is not the official syllabus and carries no dates. Module
        order, content and graduate extensions may change or be rejected.
      </Notice>
      <ol className="mt-6 space-y-3">
        {MODULES.map((m) => (
          <li key={m.slug} className="rounded-xl border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">M{String(m.number).padStart(2, "0")}</span>
              <h2 className="font-medium">{m.title}</h2>
              {m.lab && (
                <Badge variant="outline" asChild>
                  <Link href={m.lab}>Lab</Link>
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{m.summary}</p>
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer text-brand">Objectives and proposed graduate extension</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                {m.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <p className="mt-2 text-muted-foreground">
                <strong className="text-foreground">Graduate (proposed):</strong> {m.graduateExtension}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
