import type { Metadata } from "next";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { PageHeader } from "@/components/layout/page-header";
import { PROMPTS } from "@/lib/ai/prompts";

export const metadata: Metadata = { title: "Professor Copilot" };

// Server component: only the starter questions are sent to the browser, never the instructions.
const prompt = PROMPTS["professor"];

export default function Page() {
  return (
    <>
      <PageHeader href="/professor/ai-copilot" />
      <AssistantChat
        assistant="professor"
        name={prompt.name}
        starters={prompt.starters}
        intro={<>Drafts lesson plans, assessment ideas, rubric outlines and lab review checklists for the professor to decide on. Nothing it produces is approved policy. In this release responses are simulated offline from approved course material.</>}
      />
    </>
  );
}
