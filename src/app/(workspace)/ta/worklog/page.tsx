import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { WorklogView } from "@/components/ta/worklog-view";

export const metadata: Metadata = { title: "Work hours" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/worklog" />
      <TaWorkspace>
        <WorklogView />
      </TaWorkspace>
    </>
  );
}
