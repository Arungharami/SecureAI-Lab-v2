import type { Metadata } from "next";
import { EngineeringStudio } from "@/components/studio/engineering-studio";

export const metadata: Metadata = { title: "Agent Studio" };
export default function Page() {
  return <EngineeringStudio variant="agents" />;
}
