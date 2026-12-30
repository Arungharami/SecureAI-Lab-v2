import type { Metadata } from "next";
import { RuntimeWizard } from "@/components/studio/runtime-wizard";
export const metadata: Metadata = { title: "AI Runtime Setup" };
export default function Page() { return <RuntimeWizard />; }
