import type { Metadata } from "next";
import { ProjectWorkspace } from "@/components/projects/project-workspace";
import { LABS } from "@/content/labs";

const lab = LABS.find((l) => l.slug === "project-studio")!;

export const metadata: Metadata = { title: `Lab ${String(lab.number).padStart(2, "0")} ${lab.title}` };

export default function Page() {
  return <ProjectWorkspace labSlug="project-studio" />;
}
