import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ExperimentsView } from "@/components/research/research-views";

export const metadata: Metadata = { title: "Experiments" };

export default function Page() {
  return (
    <>
      <PageHeader href="/research/experiments" />
      <ExperimentsView />
    </>
  );
}
