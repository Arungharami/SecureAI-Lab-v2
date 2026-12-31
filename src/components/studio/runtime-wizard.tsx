"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Server, Wifi } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ExecutionMode = "demonstration" | "local" | "hosted";

export function RuntimeWizard() {
  const [mode, setMode] = useState<ExecutionMode>("demonstration");
  const [status, setStatus] = useState<Record<string, { available: boolean; description: string; model?: string | null; reason?: string }> | null>(null);
  const [testResult, setTestResult] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    void fetch("/api/runtime/status").then((response) => response.json()).then((data) => setStatus(data.executionModes)).catch(() => setStatus(null));
  }, []);

  async function testRuntime() {
    setTesting(true);
    setTestResult("");
    try {
      const response = await fetch("/api/runtime/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await response.json();
      setTestResult(data.ok ? data.text : data.error || "Connectivity test failed.");
    } catch {
      setTestResult("The runtime status service is unavailable.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <>
      <PageHeader href="/studio/setup" description="Choose an execution mode and verify server-side connectivity without exposing credentials." />
      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Server className="size-4 text-brand" aria-hidden /> Execution mode</CardTitle><CardDescription>Choose where the next model request will run.</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {(["demonstration", "local", "hosted"] as ExecutionMode[]).map((option) => (
              <button key={option} type="button" onClick={() => setMode(option)} className={`w-full rounded-md border p-3 text-left ${mode === option ? "border-brand bg-accent" : "bg-card"}`}>
                <span className="block text-sm font-medium capitalize">{option}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{status?.[option]?.description ?? "Checking availability…"}</span>
              </button>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Wifi className="size-4 text-brand" aria-hidden /> Connectivity check</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid gap-2 sm:grid-cols-3">
              {(["demonstration", "local", "hosted"] as ExecutionMode[]).map((option) => (
                <div key={option} className="rounded-md border p-3 text-sm"><dt className="text-xs text-muted-foreground capitalize">{option}</dt><dd className="mt-1 font-medium">{status?.[option]?.available ? "Available" : "Unavailable"}</dd></div>
              ))}
            </dl>
            {mode === "hosted" && status?.hosted?.model && <p className="rounded-md border p-3 text-sm">Configured model: <code>{status.hosted.model}</code></p>}
            {mode === "hosted" && !status?.hosted?.available && <p className="rounded-md border border-warning/40 p-3 text-sm">{status?.hosted?.reason ?? "Hosted inference is not configured."}</p>}
            {mode === "local" && !status?.local?.available && <p className="rounded-md border border-warning/40 p-3 text-sm">Set `OLLAMA_BASE_URL` on the server and restart the application to enable the local option.</p>}
            <Button onClick={testRuntime} disabled={testing}><CheckCircle2 aria-hidden /> {testing ? "Testing…" : "Run connectivity test"}</Button>
            {testResult && <p role="status" className="rounded-md border p-3 text-sm">{testResult}</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
