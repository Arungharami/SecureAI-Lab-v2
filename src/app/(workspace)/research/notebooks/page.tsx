import type { Metadata } from "next";
import { PlannedPage } from "@/components/common/planned-page";

export const metadata: Metadata = { title: "Notebooks" };

export default function Page() {
  return (
    <PlannedPage
      href="/research/notebooks"
      plan={[
        "Downloadable Python notebooks that reproduce the lab simulations offline (no execution inside the Vercel application).",
        "Pinned dependency manifests and fixed random seeds for reproducibility.",
        "Synthetic datasets only; no student data.",
      ]}
      related={[
        { href: "/research/experiments", label: "Experiment template" },
        { href: "/research/library", label: "Library" },
      ]}
    />
  );
}
