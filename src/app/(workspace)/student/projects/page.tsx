import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { MilestonesView } from "@/components/student/student-views";

export const metadata: Metadata = { title: "Project milestones" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student/projects" />
      <MilestonesView />
    </>
  );
}
