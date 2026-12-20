import type { Metadata } from "next";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { PageHeader } from "@/components/layout/page-header";
import { PROMPTS } from "@/lib/ai/prompts";

export const metadata: Metadata = { title: "TA Copilot" };

// Server component: only the starter questions are sent to the browser, never the instructions.
const prompt = PROMPTS["ta"];

export default function Page() {
  return (
    <>
      <PageHeader href="/ta/ai-copilot" />
      <AssistantChat
        assistant="ta"
        name={prompt.name}
        starters={prompt.starters}
        intro={<>Helps plan the week, prepare labs and office hours, and draft FAQs, feedback guidance and reports. Decisions on grades, integrity and policy stay with the professor. In this release responses are simulated offline from approved course material; no external AI service is called.</>}
      />
    </>
  );
}
