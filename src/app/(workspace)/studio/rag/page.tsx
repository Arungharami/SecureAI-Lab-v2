import type { Metadata } from "next";
import { RagStudio } from "@/components/studio/rag-studio";

export const metadata: Metadata = { title: "RAG Studio" };
export default function Page() {
  return <RagStudio />;
}
