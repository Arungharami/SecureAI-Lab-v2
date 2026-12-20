import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { TasksView } from "@/components/ta/tasks-view";

export const metadata: Metadata = { title: "Tasks" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/tasks" />
      <TaWorkspace>
        <TasksView />
      </TaWorkspace>
    </>
  );
}
