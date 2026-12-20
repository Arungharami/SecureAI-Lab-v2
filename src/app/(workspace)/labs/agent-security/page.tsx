import type { Metadata } from "next";
import { AgentSecurityLab } from "@/components/labs/agent-security-lab";

export const metadata: Metadata = { title: "Lab 04 Agent Security" };

export default function Page() {
  return <AgentSecurityLab />;
}
