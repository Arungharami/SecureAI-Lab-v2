import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { routeIcon } from "@/components/layout/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RESEARCH_TOPICS, RESOURCES } from "@/content/research";
import { ROUTES } from "@/content/routes";

export const metadata: Metadata = { title: "Research center" };

export default function Page() {
  const pages = ROUTES.filter((r) => r.section === "research" && r.href !== "/research");
  return (
    <div className="space-y-6">
      <PageHeader href="/research" />
      <p className="max-w-3xl text-sm text-muted-foreground">
        A curated, citation-checked reference library and a reproducible experiment template. Every entry links to its
        primary source; identifiers that could not be verified are omitted rather than guessed. Any future educational
        research involving students requires institutional and research-ethics review before data collection.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((r) => {
          const Icon = routeIcon(r.icon);
          return (
            <Link key={r.href} href={r.href} className="group rounded-xl focus-visible:outline-2">
              <Card className="h-full transition-colors group-hover:border-brand/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="size-4 text-brand" aria-hidden /> {r.title}
                  </CardTitle>
                  <CardDescription>{r.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <StatusBadge status={r.status} />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      <Card>
        <CardHeader><CardTitle>Research methodology</CardTitle><CardDescription>Proposed evidence-first workflow for reproducible evaluation.</CardDescription></CardHeader>
        <CardContent>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {["Define the research question and threat model", "Choose synthetic data and a comparison baseline", "Predefine measures and replicate with fixed settings", "Report evidence, limitations and ethics considerations"].map((step, i) => <li key={step} className="rounded-lg border p-3"><p className="mb-1 font-semibold text-brand">Step {i + 1}</p>{step}</li>)}
          </ol>
          <div className="mt-4 flex flex-wrap gap-4 text-sm"><Link href="/research/experiments" className="text-brand underline">Plan an experiment</Link><Link href="/research/library" className="text-brand underline">Find primary references</Link><Link href="/student/projects" className="text-brand underline">Capstone milestones</Link></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Research topics</CardTitle>
          <CardDescription>{RESOURCES.length} curated references across {RESEARCH_TOPICS.length} topics.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-2">
            {RESEARCH_TOPICS.map((t) => (
              <li key={t} className="rounded-md border px-2.5 py-1 text-sm">
                {t} <span className="text-muted-foreground tabular-nums">· {RESOURCES.filter((r) => r.topics.includes(t)).length}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
