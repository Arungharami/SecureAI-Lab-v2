import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, ApprovalsView } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "Approvals" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/approvals" />
      <ProfessorWorkspace>
        <ApprovalsView />
      </ProfessorWorkspace>
    </>
  );
}
