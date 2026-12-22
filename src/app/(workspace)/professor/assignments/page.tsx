import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfessorWorkspace } from "@/components/professor/professor-views";
import { ModulePlanner } from "@/components/professor/module-planner";
export const metadata: Metadata = { title: "Assignments" };
export default function Page() {
  return <><PageHeader href="/professor/assignments" /><ProfessorWorkspace><ModulePlanner mode="assignments" /></ProfessorWorkspace></>;
}
