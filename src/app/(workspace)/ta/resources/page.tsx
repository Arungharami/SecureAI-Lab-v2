import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { OnboardingChecklist } from "@/components/ta/operations-views";
import { TaWorkspace } from "@/components/ta/workspace";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "TA resources" };

const LINKS = [
  { href: "/documentation#ta-handbook", label: "TA handbook", text: "Responsibilities, weekly rhythm, escalation paths." },
  { href: "/ta/student-support", label: "Troubleshooting guides", text: "Environment, API keys, Git and rate limits." },
  { href: "/ta/grading", label: "Feedback templates", text: "Rubric-anchored comment templates (synthetic)." },
  { href: "/course/resources", label: "Reference library", text: "OWASP, NIST, MITRE and CISA resources." },
];

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/resources" />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <TaWorkspace>
          <OnboardingChecklist />
        </TaWorkspace>
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Quick links</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-medium hover:underline">
                    {l.label}
                  </Link>
                  <p className="text-muted-foreground">{l.text}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
