import { CircleCheck, CircleSlash, Lock } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoadingState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { ToneBadge } from "@/components/layout/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { aiStatus } from "@/lib/ai/provider";
import { authConfigured } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Operating modes" };

async function Modes() {
  await connection(); // read configuration at request time, never baked into the build
  const privateReady = authConfigured();
  const ai = aiStatus();
  const modes = [
    {
      name: "Public Demo",
      state: "Enabled",
      tone: "success" as const,
      icon: CircleCheck,
      body: "Synthetic data only, stored in each visitor's browser. Demo roles grant no server permissions. Safe to share.",
    },
    {
      name: "Private TA Workspace",
      state: privateReady ? "Configured (verification pending)" : "Disabled",
      tone: privateReady ? ("warning" as const) : ("neutral" as const),
      icon: privateReady ? Lock : CircleSlash,
      body: privateReady
        ? "Credentials are present, but no session verifier is implemented, so every request is still denied (deny by default)."
        : "Blocked: needs an identity provider, a Postgres database with row-level security, and PRIVATE_WORKSPACE_ENABLED=true. All server workspace APIs return 503.",
    },
    {
      name: "Authorized Academic Pilot",
      state: "Disabled",
      tone: "neutral" as const,
      icon: CircleSlash,
      body: "Requires written approval from the professor and the appropriate FAU authorities, plus research-ethics review before any student data is collected. Not available in v1.0.0.",
    },
    {
      name: "AI assistants",
      state: ai.mode === "live" ? `Live (${ai.model})` : "Simulated (offline)",
      tone: ai.mode === "live" ? ("info" as const) : ("neutral" as const),
      icon: ai.mode === "live" ? CircleCheck : CircleSlash,
      body: ai.reason,
    },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {modes.map((m) => (
        <Card key={m.name}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2 text-base">
              <span className="flex items-center gap-2">
                <m.icon className="size-4 text-muted-foreground" aria-hidden /> {m.name}
              </span>
              <ToneBadge tone={m.tone}>{m.state}</ToneBadge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{m.body}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader href="/admin" />
      <Suspense fallback={<LoadingState label="Reading configuration…" />}>
        <Modes />
      </Suspense>
      <p className="max-w-3xl text-xs text-muted-foreground">
        This page shows modes only, never secret values. Changing modes requires redeploying with different environment variables; there is no
        in-app switch, so a visitor cannot enable a mode from the browser.
      </p>
    </div>
  );
}
