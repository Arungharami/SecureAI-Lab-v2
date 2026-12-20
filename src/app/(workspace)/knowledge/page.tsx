import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { KnowledgeView } from "@/components/research/research-views";

export const metadata: Metadata = { title: "Knowledge base" };

export default function Page() {
  return (
    <>
      <PageHeader href="/knowledge" />
      <KnowledgeView />
    </>
  );
}
