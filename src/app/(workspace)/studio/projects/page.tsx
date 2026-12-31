import type { Metadata } from "next";
import { ProjectWorkspace } from "@/components/projects/project-workspace";
import { TemplateLibrary } from "@/components/projects/template-library";

export const metadata: Metadata = { title: "Project Workspace" };

export default function Page() {
  return (
    <>
      <ProjectWorkspace />
      <div className="mt-8"><TemplateLibrary /></div>
    </>
  );
}
