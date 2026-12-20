import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";

export const metadata: Metadata = { title: "Assessments" };

export default function Page() {
  return (
    <PlannedPage
      href="/professor/assessments"
      plan={["Assessment blueprint mapping questions to objectives", "Question bank drafts for professor review", "Exam dates and policies remain in the official syllabus"]}
      related={[{ href: "/student/practice", label: "Practice quizzes" }, { href: "/professor/rubrics", label: "Rubric builder" }]}
    />
  );
}
