import type { Metadata } from "next";
import { McpStudio } from "@/components/studio/mcp-studio";

export const metadata: Metadata = { title: "MCP Studio" };
export default function Page() {
  return <McpStudio />;
}
