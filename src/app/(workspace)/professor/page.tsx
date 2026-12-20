import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, ProfessorOverview } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "Professor overview" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor" />
      <ProfessorWorkspace>
        <ProfessorOverview />
      </ProfessorWorkspace>
    </>
  );
}
