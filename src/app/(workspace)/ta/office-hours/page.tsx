import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { OfficeHoursView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Office hours" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/office-hours" />
      <TaWorkspace>
        <OfficeHoursView />
      </TaWorkspace>
    </>
  );
}
