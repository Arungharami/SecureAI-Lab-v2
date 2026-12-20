import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RESOURCES } from "@/content/research";

export const metadata: Metadata = { title: "Student resources" };

const START = ["owasp-llm-top10", "nist-ai-rmf", "mitre-atlas", "owasp-cheatsheets", "cisa-secure-by-design"];

export default function Page() {
  return (
    <>
      <PageHeader href="/student/resources" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Responsible AI use (proposed guidance)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">The professor&apos;s syllabus is the only authoritative AI policy. Until it says otherwise, a sensible default:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Use AI to explain concepts, generate practice questions and review your reasoning.</li>
              <li>Write your own graded work. Do not submit AI output as your own.</li>
              <li>Cite AI assistance where the professor requires it.</li>
              <li>Never paste other students&apos; work, personal data, credentials or confidential material into an AI tool.</li>
              <li>Verify AI claims against primary sources; models can be confidently wrong.</li>
              <li>Security exercises happen only in sanctioned, isolated environments, never against real systems you do not own.</li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Start here</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              {RESOURCES.filter((r) => START.includes(r.id)).map((r) => (
                <li key={r.id}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                    {r.title}
                  </a>
                  <p className="text-muted-foreground">{r.summary}</p>
                </li>
              ))}
            </ul>
            <Link href="/research/library" className="mt-4 inline-block text-sm font-medium text-brand hover:underline">
              Full reference library →
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
