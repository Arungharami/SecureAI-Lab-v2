import type { Metadata } from "next";
import { PromptInjectionLab } from "@/components/labs/prompt-injection-lab";

export const metadata: Metadata = { title: "Lab 02 Prompt Injection" };

export default function Page() {
  return <PromptInjectionLab />;
}
