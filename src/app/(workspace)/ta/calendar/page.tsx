import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { CalendarView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/calendar" />
      <TaWorkspace>
        <CalendarView />
      </TaWorkspace>
    </>
  );
}
