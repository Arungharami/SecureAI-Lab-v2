import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { MilestonesView } from "@/components/student/student-views";
import { TemplateLibrary } from "@/components/projects/template-library";

export const metadata: Metadata = { title: "Project milestones" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student/projects" />
      <MilestonesView />
      <div className="mt-8"><TemplateLibrary /></div>
    </>
  );
}
