import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { StudentAssignmentsView } from "@/components/student/student-views";

export const metadata: Metadata = { title: "Assignments" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student/assignments" />
      <StudentAssignmentsView />
    </>
  );
}
