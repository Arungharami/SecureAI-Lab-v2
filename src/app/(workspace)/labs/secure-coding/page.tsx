import type { Metadata } from "next";
import { SecureCodingLab } from "@/components/labs/secure-coding-lab";

export const metadata: Metadata = { title: "Lab 01 Secure Coding" };

export default function Page() {
  return <SecureCodingLab />;
}
