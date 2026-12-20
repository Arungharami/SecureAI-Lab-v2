import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";
import { LABS } from "@/content/labs";

const lab = LABS.find((l) => l.slug === "phishing-detection")!;

export const metadata: Metadata = { title: `Lab ${String(lab.number).padStart(2, "0")} ${lab.title}` };

export default function Page() {
  return (
    <PlannedPage
      href="/labs/phishing-detection"
      plan={[lab.concept, ...lab.plan, "Same lab structure as the functional labs: objectives, safety boundaries, reset, reproducibility and a knowledge check."]}
      related={[
        { href: "/labs/secure-coding", label: "Lab 01 Secure Coding" },
        { href: "/labs/prompt-injection", label: "Lab 02 Prompt Injection" },
        { href: "/labs/agent-security", label: "Lab 04 Agent Security" },
      ]}
    />
  );
}
