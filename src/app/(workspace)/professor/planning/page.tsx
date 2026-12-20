import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, PlanningView } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "Course planning" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/planning" />
      <ProfessorWorkspace>
        <PlanningView />
      </ProfessorWorkspace>
    </>
  );
}
