import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { TaDashboardView } from "@/components/ta/dashboard-view";

export const metadata: Metadata = { title: "TA command center" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta" />
      <TaWorkspace>
        <TaDashboardView />
      </TaWorkspace>
    </>
  );
}
