import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, DelegationView } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "TA delegation" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/tasks" />
      <ProfessorWorkspace>
        <DelegationView />
      </ProfessorWorkspace>
    </>
  );
}
