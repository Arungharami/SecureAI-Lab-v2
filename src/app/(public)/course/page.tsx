import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage, Section } from "@/components/common/public-page";
import { Notice } from "@/components/common/states";
import { CURRICULUM_STATUS, MODULES } from "@/content/curriculum";

export const metadata: Metadata = { title: "Course overview" };

export default function Page() {
  return (
    <PublicPage href="/course">
      <Notice tone="warning" title="Canvas is authoritative">
        Official materials, assignments, submissions, deadlines, grading policies and grades are published in Canvas by the instructor. This
        page does not state official dates, examinations, textbooks or grading weights.
      </Notice>
      <Section title="Course">
        <ul>
          <li>
            <strong>CAI 4742</strong> (undergraduate) and <strong>COT 5930</strong> (graduate): Security Engineering with Generative AI
          </li>
          <li>Florida Atlantic University, Spring 2027</li>
          <li>Instructor: Dr. Ionut Cardei · Teaching assistant: Arun Kumar Gharami</li>
        </ul>
      </Section>
      <Section title="What this platform adds">
        <p>
          Hands-on, browser-only laboratories, a reference library with verified citations, practice questions and a proposed module
          sequence. Differences between the undergraduate and graduate sections are decided by the instructor; graduate extensions shown here
          are proposals only.
        </p>
      </Section>
      <Section title={CURRICULUM_STATUS}>
        <p>
          A {MODULES.length}-module sequence has been drafted for discussion. See the <Link href="/course/roadmap">proposed roadmap</Link>.
        </p>
      </Section>
    </PublicPage>
  );
}
