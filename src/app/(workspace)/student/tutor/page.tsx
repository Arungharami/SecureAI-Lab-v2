import type { Metadata } from "next";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { PageHeader } from "@/components/layout/page-header";
import { PROMPTS } from "@/lib/ai/prompts";

export const metadata: Metadata = { title: "AI Tutor" };

// Server component: only the starter questions are sent to the browser, never the instructions.
const prompt = PROMPTS["student"];

export default function Page() {
  return (
    <>
      <PageHeader href="/student/tutor" />
      <AssistantChat
        assistant="student"
        name={prompt.name}
        starters={prompt.starters}
        intro={<>A Socratic tutor that explains concepts and gives progressive hints. It will not write graded work, answer assignment, quiz or exam questions, or reveal solutions. Follow the professor&apos;s AI policy. In this release responses are simulated offline from approved course material.</>}
      />
    </>
  );
}
