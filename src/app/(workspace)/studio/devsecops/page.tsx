import type { Metadata } from "next";
import { DevSecOpsStudio } from "@/components/studio/remaining-studios";
export const metadata: Metadata = { title: "DevSecOps Studio" };
export default function Page() { return <DevSecOpsStudio />; }
