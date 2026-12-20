import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { SemesterReviewView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Semester review" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/semester-review" />
      <TaWorkspace>
        <SemesterReviewView />
      </TaWorkspace>
    </>
  );
}
