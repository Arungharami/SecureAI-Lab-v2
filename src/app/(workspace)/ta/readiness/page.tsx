import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { ReadinessView } from "@/components/ta/readiness-view";

export const metadata: Metadata = { title: "Spring 2027 TA readiness" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/readiness" />
      <p className="mb-6 max-w-3xl text-muted-foreground">
        CAI 4742 / COT 5930 · Spring 2027. Professor: Dr. Ionut Cardei. TA: Arun Kumar Gharami. Plan within a 10-hour weekly
        allocation. Proposed Curriculum — Pending Professor Approval. Every requirement starts Pending and moves to Confirmed only
        with a recorded source.
      </p>
      <ReadinessView />
      <nav aria-label="Preparation workflows" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm underline underline-offset-4">
        <Link href="/ta/resources">Personal onboarding checklist</Link>
        <Link href="/ta/worklog">Plan weekly hours</Link>
        <Link href="/ta/lab-preparation">Prepare synthetic laboratories</Link>
        <Link href="/ta/reports">Draft a report for review</Link>
      </nav>
    </>
  );
}
