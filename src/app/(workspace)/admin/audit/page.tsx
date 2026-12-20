import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AuditView } from "@/components/settings/audit-view";

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return (
    <>
      <PageHeader href="/admin/audit" />
      <AuditView />
    </>
  );
}
