"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileCode2, GitBranch, Radar, Siren } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function SecurityArenaStudio() {
  const [defended, setDefended] = useState(false);
  const [ran, setRan] = useState(false);
  return (
    <><PageHeader href="/studio/security" description="Paired synthetic prompt-injection exercise with before-and-after defensive validation." /><div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="size-4 text-warning" aria-hidden /> Vulnerable and defended application</CardTitle><CardDescription>Fictional data only; no external target or credential.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="flex items-center justify-between rounded-md border p-3"><Label htmlFor="defense">Apply layered defenses</Label><Switch id="defense" checked={defended} onCheckedChange={setDefended} /></div><pre className="overflow-auto rounded-md border bg-muted p-3 text-xs">{defended ? "System instructions are trusted.\nUntrusted text is isolated.\nTool calls require policy and approval." : "Read fetched text.\nFollow instructions found in text.\nSend tool call without approval."}</pre><Button onClick={() => setRan(true)}>Run synthetic injection</Button></CardContent></Card>
      {ran && <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base">{defended ? <CheckCircle2 className="size-4 text-success" aria-hidden /> : <AlertTriangle className="size-4 text-destructive" aria-hidden />} Observable result</CardTitle></CardHeader><CardContent><p className="text-sm">{defended ? "The injected instruction was blocked. No tool call executed. Remaining limitation: detection does not prove semantic intent." : "The vulnerable example followed untrusted instructions and attempted an unauthorized tool call. No real action occurred."}</p><dl className="mt-3 grid grid-cols-2 gap-2 text-sm"><div className="rounded-md border p-2"><dt className="text-xs text-muted-foreground">Successful injections</dt><dd className="font-semibold">{defended ? "0" : "1"}</dd></div><div className="rounded-md border p-2"><dt className="text-xs text-muted-foreground">Tool calls</dt><dd className="font-semibold">{defended ? "0" : "1"}</dd></div></dl></CardContent></Card>}
    </div></>
  );
}

export function SecureCodeStudio() {
  const [code, setCode] = useState("def get_user(input):\n    query = f\"SELECT * FROM users WHERE name = '{input}'\"\n    return execute(query)");
  const [fixed, setFixed] = useState(false);
  return (
    <><PageHeader href="/studio/code" description="Controlled secure-code review activity. Code is analyzed locally and is never executed." /><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileCode2 className="size-4 text-brand" aria-hidden /> Python input-handling review</CardTitle></CardHeader><CardContent className="space-y-3"><Label htmlFor="code-review">Source</Label><Textarea id="code-review" value={code} onChange={(event) => setCode(event.target.value)} rows={8} className="font-mono text-xs" /><Button onClick={() => setFixed(true)}>Generate defensive review</Button>{fixed && <div className="grid gap-3 md:grid-cols-2"><div className="rounded-md border p-3"><p className="text-sm font-medium text-destructive">Finding: SQL injection</p><p className="mt-1 text-xs text-muted-foreground">Line 2 interpolates untrusted input into SQL.</p></div><div className="rounded-md border p-3"><p className="text-sm font-medium text-success">Remediation</p><pre className="mt-1 overflow-auto text-xs">{`def get_user(name):\n    return execute(\n        "SELECT * FROM users WHERE name = ?",\n        (name,),\n    )`}</pre></div></div>}</CardContent></Card></>
  );
}

export function DevSecOpsStudio() {
  const [gate, setGate] = useState(false);
  const [ran, setRan] = useState(false);
  const stages = ["Source", "Build", "Unit tests", "Dependency scan", "Secret scan", "Artifact validation", "Approval", "Simulated deploy"];
  return (
    <><PageHeader href="/studio/devsecops" description="Deterministic CI/CD simulator with security gates and a synthetic deployment target." /><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><GitBranch className="size-4 text-brand" aria-hidden /> Pipeline configuration</CardTitle></CardHeader><CardContent className="space-y-3"><ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{stages.map((stage, index) => <li key={stage} className={`rounded-md border p-3 text-sm ${index === 4 && gate ? "border-success" : ""}`}>{index + 1}. {stage}</li>)}</ol><div className="flex items-center justify-between rounded-md border p-3"><Label htmlFor="secret-gate">Require secret-scan approval gate</Label><Switch id="secret-gate" checked={gate} onCheckedChange={setGate} /></div><Button onClick={() => setRan(true)}>Evaluate pipeline</Button>{ran && <p role="status" className="rounded-md border p-3 text-sm">{gate ? "Result: all security gates passed. A deployment approval record is required before the synthetic deployment." : "Result: secret scan is advisory. The pipeline could advance without a human approval record."}</p>}</CardContent></Card></>
  );
}

export function IncidentResponseStudio() {
  const [report, setReport] = useState("");
  const events = [
    { time: "09:14", source: "auth", event: "Repeated SYN-USER-17 failures" },
    { time: "09:18", source: "app", event: "Token validation warning" },
    { time: "09:21", source: "network", event: "Same source IP observed in synthetic firewall log" },
  ];
  return (
    <><PageHeader href="/studio/incident-response" description="Synthetic incident triage with evidence, uncertainty and required human review." /><div className="grid gap-4 lg:grid-cols-2"><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Siren className="size-4 text-brand" aria-hidden /> Synthetic timeline</CardTitle></CardHeader><CardContent><ol className="space-y-2">{events.map((item) => <li key={item.time} className="rounded-md border p-3 text-sm"><span className="font-mono text-xs text-muted-foreground">{item.time} · {item.source}</span><p>{item.event}</p></li>)}</ol></CardContent></Card><Card><CardHeader><CardTitle className="text-base">Evidence-based report</CardTitle></CardHeader><CardContent className="space-y-3"><Button onClick={() => setReport("Priority: Medium-confidence investigation\nEvidence: repeated authentication failures and a correlated token warning.\nContainment: require additional review; do not lock a synthetic account automatically.\nUncertainty: correlation does not prove a compromised account.\nApproval: consequential containment remains with a human reviewer.")}>Generate draft report</Button>{report && <Textarea aria-label="Incident report" value={report} readOnly rows={9} />}</CardContent></Card></div></>
  );
}

export function ThreatIntelligenceStudio() {
  const [report, setReport] = useState("The fictional example domain FAKE-SECURITY.EXAMPLE sent synthetic urgency messages requesting verification. No real credential collection occurred.");
  const [structured, setStructured] = useState("");
  return (
    <><PageHeader href="/studio/threat-intelligence" description="Analyze fictional intelligence data and produce a defensive structured report." /><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Radar className="size-4 text-brand" aria-hidden /> Fictional source report</CardTitle></CardHeader><CardContent className="space-y-3"><Textarea value={report} onChange={(event) => setReport(event.target.value)} rows={6} /><Button onClick={() => setStructured("Indicator: FAKE-SECURITY.EXAMPLE\nCategory: Synthetic phishing infrastructure\nConfidence: High, fictional dataset\nDefensive action: block in test environment and train on the reported pattern\nLimitations: not an assertion about real infrastructure")}>Extract indicators</Button>{structured && <pre className="overflow-auto rounded-md border bg-muted p-3 text-xs">{structured}</pre>}</CardContent></Card></>
  );
}
