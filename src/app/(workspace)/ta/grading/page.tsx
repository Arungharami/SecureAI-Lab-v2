import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaWorkspace } from "@/components/ta/workspace";
import { GradingView } from "@/components/ta/operations-views";

export const metadata: Metadata = { title: "Grading support" };

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/grading" />
      <TaWorkspace>
        <GradingView />
      </TaWorkspace>
    </>
  );
}
