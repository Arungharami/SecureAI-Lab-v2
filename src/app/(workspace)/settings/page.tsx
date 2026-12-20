import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/settings/settings-view";
import { TaWorkspace } from "@/components/ta/workspace";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <>
      <PageHeader href="/settings" />
      <TaWorkspace>
        <SettingsView />
      </TaWorkspace>
    </>
  );
}
