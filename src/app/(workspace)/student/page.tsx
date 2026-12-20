import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { StudentDashboard } from "@/components/student/student-views";

export const metadata: Metadata = { title: "Learning dashboard" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student" />
      <StudentDashboard />
    </>
  );
}
