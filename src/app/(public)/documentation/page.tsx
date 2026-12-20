import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage, Section } from "@/components/common/public-page";

export const metadata: Metadata = { title: "Documentation" };

const TOC = [
  ["architecture", "Architecture"],
  ["modes", "Operating modes"],
  ["ta-handbook", "TA handbook"],
  ["professor-handbook", "Professor handbook"],
  ["student-handbook", "Student handbook"],
  ["labs", "Laboratory safety"],
  ["ai", "AI policy"],
  ["shortcuts", "Keyboard shortcuts"],
] as const;

export default function Page() {
  return (
    <PublicPage href="/documentation">
      <nav aria-label="On this page" className="mb-4 flex flex-wrap gap-2 text-sm">
        {TOC.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-md border px-2.5 py-1 hover:border-brand/50">
            {label}
          </a>
        ))}
      </nav>
      <Section id="architecture" title="Architecture">
        <p>
          A single Next.js application on Vercel. Pages render on the server; personal and demo data live in the browser&apos;s local
          storage, validated by schemas on every read and write. The server holds no user data in v1.0.0. Three server endpoints exist: a
          health check, an AI chat endpoint (simulated offline unless an AI gateway key is configured), and a workspace endpoint that denies
          every request until authentication is configured.
        </p>
        <p>The full architecture, threat model and decision records are maintained in the project repository.</p>
      </Section>
      <Section id="modes" title="Operating modes">
        <ul>
          <li><strong>Public Demo</strong> (enabled): synthetic data only; anyone can use it.</li>
          <li><strong>Private TA Workspace</strong> (disabled): needs an identity provider and a database with row-level security.</li>
          <li><strong>Authorized Academic Pilot</strong> (disabled): needs institutional approval and research-ethics review.</li>
        </ul>
        <p>Current status: <Link href="/admin">Operating modes</Link>.</p>
      </Section>
      <Section id="ta-handbook" title="TA handbook">
        <ul>
          <li><strong>Allocation:</strong> 10 hours per week, split across grading, office hours, lab preparation, professor communication, resources and reporting. Adjust the split in Settings after confirming it with the professor.</li>
          <li><strong>Weekly rhythm:</strong> plan on Monday in <Link href="/ta/today">Today</Link>, log time as you work, and generate the weekly report on Friday. Review the report before sharing it; it is never sent automatically.</li>
          <li><strong>Over-allocation:</strong> warnings appear at 80%, 90% and 100%. Raise expected overruns with the professor before working them.</li>
          <li><strong>Development time:</strong> work on this prototype is logged as development and never counts as TA time unless the professor authorizes it.</li>
          <li><strong>Grading:</strong> the grading tools only organize work. Grades are decided by humans and recorded in Canvas. Escalate disputes and integrity concerns to the professor.</li>
          <li><strong>Privacy:</strong> never enter student names, IDs, grades or private messages. This tracker is not an official timekeeping record.</li>
        </ul>
      </Section>
      <Section id="professor-handbook" title="Professor handbook">
        <p>
          The professor workspace demonstrates delegation, an approval lifecycle (draft → submitted → approved → published) with a decision
          history, a responsibility matrix and a rubric builder. Every item starts as <strong>Proposed</strong> or <strong>Pending</strong>.
          In the public demo, anyone can act as the demo professor, so nothing there is a real decision.
        </p>
      </Section>
      <Section id="student-handbook" title="Student handbook">
        <p>
          Choose the undergraduate or graduate pathway, work through practice questions, run the labs and track milestones. Progress is saved
          in your browser only. The tutor explains concepts but will not complete graded work. Always follow the instructions in Canvas.
        </p>
      </Section>
      <Section id="labs" title="Laboratory safety">
        <ul>
          <li>All labs are deterministic simulations that run in your browser against synthetic data.</li>
          <li>No lab sends traffic to external systems, executes uploaded code, or performs scanning, credential attacks or exploitation.</li>
          <li>Apply these techniques only to systems you own or are explicitly authorized to test.</li>
        </ul>
      </Section>
      <Section id="ai" title="AI policy">
        <ul>
          <li>Simulated responses are labelled. Live mode is used only when an operator configures it on the server.</li>
          <li>Inputs are screened for personal information and prompt-injection patterns before any model call.</li>
          <li>Assistants cite the course knowledge base and refuse to complete graded work or reveal confidential material.</li>
          <li>Do not submit protected student records, private employment information or confidential course material.</li>
        </ul>
      </Section>
      <Section id="shortcuts" title="Keyboard shortcuts">
        <ul>
          <li><kbd>Ctrl/⌘ + K</kbd>: command palette</li>
          <li><kbd>Shift + ?</kbd>: shortcut list</li>
          <li><kbd>Alt + T</kbd>: start or stop the TA timer</li>
          <li><kbd>Ctrl/⌘ + B</kbd>: collapse the sidebar</li>
        </ul>
      </Section>
    </PublicPage>
  );
}
