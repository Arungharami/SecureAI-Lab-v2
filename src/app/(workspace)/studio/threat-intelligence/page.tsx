import type { Metadata } from "next";
import { ThreatIntelligenceStudio } from "@/components/studio/remaining-studios";
export const metadata: Metadata = { title: "Threat Intelligence Studio" };
export default function Page() { return <ThreatIntelligenceStudio />; }
