import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage, Section } from "@/components/common/public-page";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <PublicPage href="/privacy">
      <Section title="What is stored, and where">
        <ul>
          <li><strong>In your browser only:</strong> TA tasks and time entries, report drafts, student progress, professor-demo edits, theme and sidebar preferences, and a local event log. You can export, import or delete them in <Link href="/settings">Settings</Link>.</li>
          <li><strong>On the server:</strong> nothing about you. AI chat messages are processed in memory to produce a response and are not stored. Request metadata may appear in the hosting provider&apos;s standard logs.</li>
        </ul>
      </Section>
      <Section title="What is never collected">
        <ul>
          <li>Student names, IDs, submissions, scores or grades.</li>
          <li>Signed employment documents, private emails or personal identification information.</li>
          <li>Accounts, passwords or payment details: there is no sign-in in v1.0.0.</li>
        </ul>
      </Section>
      <Section title="AI assistants">
        <p>
          By default the assistants run in a simulated offline mode and nothing leaves the application. If an operator enables live mode,
          redacted messages are sent to the configured model provider through an AI gateway to produce a reply. Do not enter personal or
          confidential information.
        </p>
      </Section>
      <Section title="Analytics and cookies">
        <p>No advertising, tracking cookies or third-party analytics scripts are used.</p>
      </Section>
      <Section title="Research">
        <p>
          No data from this platform is used for research. Any future educational research involving students requires institutional and
          research-ethics review before data collection.
        </p>
      </Section>
    </PublicPage>
  );
}
