import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { TodayView } from "@/components/ta/dashboard-view";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/today" />
      <TaWorkspace>
        <TodayView />
      </TaWorkspace>
    </>
  );
}
