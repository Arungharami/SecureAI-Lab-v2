import type { Metadata } from "next";
import { NeuralTrainingStudio } from "@/components/studio/neural-training-studio";
export const metadata: Metadata = { title: "Neural Network Training" };
export default function Page() { return <NeuralTrainingStudio />; }
