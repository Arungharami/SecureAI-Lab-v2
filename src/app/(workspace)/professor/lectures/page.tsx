import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";

export const metadata: Metadata = { title: "Lectures" };

export default function Page() {
  return (
    <PlannedPage
      href="/professor/lectures"
      plan={["Week-by-week lecture organizer linked to the proposed modules", "Lecture checklist: objectives, demo, exercise, knowledge check", "Links to approved materials only"]}
      related={[{ href: "/course/roadmap", label: "Proposed roadmap" }, { href: "/professor/ai-copilot", label: "Draft a lesson plan" }]}
    />
  );
}
