import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressView } from "@/components/student/student-views";

export const metadata: Metadata = { title: "Progress" };

export default function Page() {
  return (
    <>
      <PageHeader href="/student/progress" />
      <ProgressView />
    </>
  );
}
