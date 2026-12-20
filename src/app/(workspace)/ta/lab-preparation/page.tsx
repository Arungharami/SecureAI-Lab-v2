import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { LabPrepView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Lab preparation" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/lab-preparation" />
      <TaWorkspace>
        <LabPrepView />
      </TaWorkspace>
    </>
  );
}
