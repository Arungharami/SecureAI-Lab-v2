import type { Metadata } from "next";
import { EngineeringStudio } from "@/components/studio/engineering-studio";

export const metadata: Metadata = { title: "Model Studio" };
export default function Page() {
  return <EngineeringStudio variant="models" />;
}
