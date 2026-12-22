import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { CalendarView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Calendar & tasks" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/calendar" actions={<><Button asChild><Link href="/ta/tasks">Manage tasks</Link></Button><Button asChild variant="outline"><Link href="/ta/office-hours">Office hours</Link></Button></>} />
      <TaWorkspace>
        <CalendarView />
      </TaWorkspace>
    </>
  );
}
