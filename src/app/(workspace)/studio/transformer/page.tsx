import type { Metadata } from "next";
import { TransformerStudio } from "@/components/studio/transformer-studio";
export const metadata: Metadata = { title: "Transformer Learning" };
export default function Page() { return <TransformerStudio />; }
