import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/common/public-page";
import { RESOURCES, toCitation } from "@/content/research";

export const metadata: Metadata = { title: "Course resources" };

export default function Page() {
  const kinds = ["framework", "standard", "guidance", "knowledge-base", "paper", "book"] as const;
  const titles: Record<(typeof kinds)[number], string> = {
    framework: "Frameworks",
    standard: "Standards",
    guidance: "Guidance",
    "knowledge-base": "Knowledge bases",
    paper: "Papers",
    book: "Books",
  };
  return (
    <PublicPage href="/course/resources">
      <p className="text-sm text-muted-foreground">
        Public references checked against their primary sources. Required readings, if any, are set by the instructor in Canvas. The full
        searchable library with BibTeX export is in the <Link className="text-brand" href="/research/library">research library</Link>.
      </p>
      {kinds.map((k) => {
        const items = RESOURCES.filter((r) => r.kind === k);
        if (!items.length) return null;
        return (
          <section key={k} className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">{titles[k]}</h2>
            <ul className="space-y-3">
              {items.map((r) => (
                <li key={r.id} className="rounded-lg border bg-card p-4 text-sm">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium hover:text-brand">
                    {r.title} <ExternalLink className="size-3.5" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <p className="mt-1 text-muted-foreground">{r.summary}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{toCitation(r)}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </PublicPage>
  );
}
