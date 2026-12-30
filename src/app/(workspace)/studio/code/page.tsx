import type { Metadata } from "next";
import { SecureCodeStudio } from "@/components/studio/remaining-studios";
export const metadata: Metadata = { title: "Secure Code Studio" };
export default function Page() { return <SecureCodeStudio />; }
