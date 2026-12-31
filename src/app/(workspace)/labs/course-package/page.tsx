import type { Metadata } from "next";
import { ClassroomLabsView } from "@/components/labs/classroom-labs";

export const metadata: Metadata = { title: "Eight Laboratory Course Package" };
export default function Page() { return <ClassroomLabsView />; }
