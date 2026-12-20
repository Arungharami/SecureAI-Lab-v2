import type { Metadata } from "next";
import { AnalyticsView } from "@/components/analytics/analytics-view";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <>
      <PageHeader href="/analytics" />
      <TaWorkspace>
        <AnalyticsView />
      </TaWorkspace>
    </>
  );
}
