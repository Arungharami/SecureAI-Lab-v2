import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace, ReportViewer } from "@/components/professor/professor-views";

export const metadata: Metadata = { title: "TA reports" };

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/reports" />
      <ProfessorWorkspace>
        <ReportViewer />
      </ProfessorWorkspace>
    </>
  );
}
