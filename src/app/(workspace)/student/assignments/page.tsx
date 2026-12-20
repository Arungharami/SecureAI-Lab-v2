import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";

export const metadata: Metadata = { title: "Assignments" };

export default function Page() {
  return (
    <PlannedPage
      href="/student/assignments"
      plan={["Read-only references to assignments published by the professor", "Links back to Canvas, which remains authoritative for instructions, submissions and grades", "No submissions or grades will ever be stored in SecureAI Lab"]}
      related={[
        { href: "/student/projects", label: "Project milestones" },
        { href: "/student/practice", label: "Practice quizzes" },
      ]}
    />
  );
}
