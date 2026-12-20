import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { StudentSupportView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Student support" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/student-support" />
      <StudentSupportView />
    </>
  );
}
