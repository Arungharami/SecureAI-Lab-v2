import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/common/public-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Demo guide" };

const STEPS = [
  { href: "/ta", title: "1. TA command center", text: "See this week's hours against the 10-hour allocation, due tasks and lab readiness. Data is synthetic." },
  { href: "/ta/worklog", title: "2. Track time", text: "Start the timer (Alt+T), pause, stop, or add a manual entry. Overlaps and duplicates are detected; corrections require a reason." },
  { href: "/ta/tasks", title: "3. Manage tasks", text: "Create a task, move it through the workflow and notice that reviewed work needs evidence before completion." },
  { href: "/ta/reports", title: "4. Weekly report", text: "Generate a draft, edit it, and confirm the review checkbox. Nothing can be exported before review, and nothing is sent automatically." },
  { href: "/labs/prompt-injection", title: "5. Prompt-injection lab", text: "Turn defenses on one at a time and watch the attack success rate change across six synthetic scenarios." },
  { href: "/labs/agent-security", title: "6. Agent security lab", text: "Compare an overprivileged agent with least privilege and human approval, and read the audit trail." },
  { href: "/professor", title: "7. Professor demonstration", text: "Walk an item through draft → submitted → approved, and edit the proposed responsibility matrix." },
  { href: "/student/tutor", title: "8. Socratic tutor", text: "Ask a concept question. Responses are simulated offline, cite course knowledge and refuse graded work." },
  { href: "/settings", title: "9. Make it yours", text: "Start a clean personal workspace, set your allocation and export a backup. Data never leaves the browser." },
];

export default function Page() {
  return (
    <PublicPage href="/demo">
      <p className="mb-6 text-sm text-muted-foreground">
        A ten-minute tour. Press <kbd className="rounded border px-1">Ctrl</kbd> + <kbd className="rounded border px-1">K</kbd> anywhere to
        jump between pages, and <kbd className="rounded border px-1">?</kbd> for keyboard shortcuts.
      </p>
      <ol className="grid gap-3 sm:grid-cols-2">
        {STEPS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="group block h-full rounded-xl">
              <Card className="h-full transition-colors group-hover:border-brand/50">
                <CardHeader>
                  <CardTitle className="text-base">{s.title}</CardTitle>
                  <CardDescription>{s.text}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-brand">{s.href}</CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
