import type { Metadata } from "next";
import { IncidentResponseStudio } from "@/components/studio/remaining-studios";
export const metadata: Metadata = { title: "Incident Response Studio" };
export default function Page() { return <IncidentResponseStudio />; }
