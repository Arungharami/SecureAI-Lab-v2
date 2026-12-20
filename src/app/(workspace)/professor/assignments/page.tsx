import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";

export const metadata: Metadata = { title: "Assignments" };

export default function Page() {
  return (
    <PlannedPage
      href="/professor/assignments"
      plan={["Assignment planning with objectives and workload estimates", "Release checklist before publishing in Canvas", "No submissions or grades are stored here"]}
      related={[{ href: "/professor/rubrics", label: "Rubric builder" }, { href: "/professor/approvals", label: "Approvals" }]}
    />
  );
}
