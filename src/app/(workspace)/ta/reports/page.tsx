import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { ReportsView } from "@/components/ta/reports-view";

export const metadata: Metadata = { title: "Weekly report" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/reports" />
      <TaWorkspace>
        <ReportsView />
      </TaWorkspace>
    </>
  );
}
