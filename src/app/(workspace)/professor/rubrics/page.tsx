import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, RubricBuilder } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "Rubric builder" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/rubrics" />
      <ProfessorWorkspace>
        <RubricBuilder />
      </ProfessorWorkspace>
    </>
  );
}
