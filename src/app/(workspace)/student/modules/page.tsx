import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ModulesView } from "@/components/student/student-views";

export const metadata: Metadata = { title: "Modules" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student/modules" />
      <ModulesView />
    </>
  );
}
