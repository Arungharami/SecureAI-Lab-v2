import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage, Section } from "@/components/common/public-page";
import { Notice } from "@/components/common/states";
import { ROUTES } from "@/content/routes";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  const count = (s: string) => ROUTES.filter((r) => r.status === s).length;
  return (
    <PublicPage href="/about">
      <Notice tone="warning" title="Independent prototype">
        SecureAI Lab is an independently developed course-support prototype. It is not an official Florida Atlantic University platform
        unless approved by the appropriate academic and institutional authorities. Canvas remains the authoritative platform for official
        course materials, assignments, submissions and grades.
      </Notice>
      <Section title="Purpose">
        <p>
          SecureAI Lab supports the teaching team and learners of CAI 4742 / COT 5930 <em>Security Engineering with Generative AI</em> with
          three things that do not fit in a learning management system: a personal operating system for the teaching assistant, browser-only
          security laboratories, and a curated research library. Its tagline is <strong>Learn. Engineer. Defend. Innovate.</strong>
        </p>
      </Section>
      <Section title="What is real and what is a demonstration">
        <ul>
          <li>
            <strong>{count("functional")} functional areas</strong>: work end to end in your browser (TA workspace, three labs, library,
            analytics, settings).
          </li>
          <li>
            <strong>{count("demo")} demonstration areas</strong>: illustrate a proposed workflow with synthetic data (professor workspace,
            proposed curriculum, AI assistants in offline mode).
          </li>
          <li>
            <strong>{count("planned")} planned areas</strong>: clearly labelled pages describing future scope. Nothing on them works yet.
          </li>
        </ul>
        <p>
          The professor workspace is a demonstration role. Nothing shown there represents decisions by the course instructor, and only
          approved institutional users may make real academic approvals.
        </p>
      </Section>
      <Section title="Data">
        <p>
          The public demonstration uses synthetic data only. Anything you enter stays in your browser&apos;s local storage. No student records,
          names, submissions or grades are stored or processed. See <Link href="/privacy">Privacy</Link> and{" "}
          <Link href="/security">Security</Link>.
        </p>
      </Section>
      <Section title="Version">
        <p>Release candidate for v1.0.0. Proposed course content is pending professor approval.</p>
      </Section>
    </PublicPage>
  );
}
