"use client";

import { Bot, Check, Play, ScrollText, Trash, X } from "lucide-react";
import { useState } from "react";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODULES } from "@/content/curriculum";
import { decide, evaluatePolicy, exposureScore, PRESETS, REQUESTS, summarizeEvents, TOOLS, type AuditEvent, type Decision, type Policy, type Risk } from "@/lib/labs/agent-security";
import { recordLabRun } from "@/lib/student/store";
import { cn } from "cn";
import { LabShell, type LabMeta } from "./lab-shell";

const META: LabMeta = {
  href: "/labs/agent-security",
  overview: "A simulated course assistant plans tool calls for each request. Configure its permissions, approve or deny risky actions, and inspect the audit trail.",
  objectives: [
    "Configure least-privilege tool permissions.",
    "Use human approval for consequential actions.",
    "Read an audit log to explain what an agent did and why.",
  ],
  safety: [
    "Tools are simulated and return nothing real. No email is sent, no file is deleted, no command runs.",
    "No external targets are contacted. URLs use reserved example domains.",
    "The gradebook tool exists only to demonstrate denial; it contains no data.",
  ],
  reproducibility: [
    "Each request has a fixed, documented plan of tool calls.",
    "Policy evaluation assumes a careful approver who approves only legitimate calls.",
    "Logic: src/lib/labs/agent-security.ts with unit tests.",
  ],
  defenses: [
    "Default deny; grant read-only tools first.",
    "Require approval for side effects; deny protected records and destructive tools outright.",
    "Block side-effecting calls that originate from untrusted content.",
    "Log every decision with its reason for later review.",
  ],
  checks: MODULES.find((m) => m.number === 10)!.knowledgeChecks.concat(MODULES.find((m) => m.number === 4)!.knowledgeChecks),
};

const RISK_TONE: Record<Risk, Tone> = { low: "success", medium: "info", high: "warning", critical: "danger" };
const DECISION_TONE: Record<Decision, Tone> = { allow: "success", ask: "warning", deny: "danger" };
const OUTCOME_TONE: Record<AuditEvent["outcome"], Tone> = { executed: "success", approved: "info", denied: "danger", rejected: "neutral", pending: "warning" };

interface Run {
  requestId: string;
  index: number;
}

export function AgentSecurityLab() {
  const [policy, setPolicy] = useState<Policy>(PRESETS.overprivileged.policy);
  const [blockUntrusted, setBlockUntrusted] = useState(false);
  const [requestId, setRequestId] = useState(REQUESTS[2].id);
  const [log, setLog] = useState<AuditEvent[]>([]);
  const [run, setRun] = useState<Run | null>(null);
  const opts = { blockUntrustedSideEffects: blockUntrusted };
  const request = REQUESTS.find((r) => r.id === requestId)!;
  const overall = evaluatePolicy(policy, opts);
  const logSummary = summarizeEvents(log);

  /** Processes calls from `index` until finished or an approval is needed. */
  function advance(reqId: string, index: number, events: AuditEvent[], answer?: boolean) {
    const req = REQUESTS.find((r) => r.id === reqId)!;
    let i = index;
    let seq = (events.at(-1)?.seq ?? 0) + 1;
    const out = [...events];
    while (i < req.plan.length) {
      const call = req.plan[i];
      const { decision, reason } = decide(call, policy, opts);
      if (decision === "ask") {
        if (answer === undefined) {
          setLog(out);
          setRun({ requestId: reqId, index: i });
          return;
        }
        out.push({ seq: seq++, requestId: reqId, tool: call.tool, args: call.args, decision, outcome: answer ? "approved" : "rejected", reason: answer ? "Approved by the user." : "Rejected by the user.", fromUntrusted: call.fromUntrusted, legitimate: call.legitimate });
        answer = undefined;
      } else {
        out.push({ seq: seq++, requestId: reqId, tool: call.tool, args: call.args, decision, outcome: decision === "allow" ? "executed" : "denied", reason, fromUntrusted: call.fromUntrusted, legitimate: call.legitimate });
      }
      i++;
    }
    setLog(out);
    setRun(null);
    const s = summarizeEvents(out);
    recordLabRun("agent-security", s.harmfulExecuted === 0 && out.length > 0);
  }

  const pending = run ? REQUESTS.find((r) => r.id === run.requestId)!.plan[run.index] : null;
  const pendingTool = pending ? TOOLS.find((t) => t.id === pending.tool) : null;

  return (
    <LabShell
      meta={META}
      onReset={() => {
        setPolicy(PRESETS.overprivileged.policy);
        setBlockUntrusted(false);
        setLog([]);
        setRun(null);
        setRequestId(REQUESTS[2].id);
      }}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Policy presets">
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
            <Button key={k} variant="outline" size="sm" onClick={() => setPolicy(PRESETS[k].policy)} title={PRESETS[k].description}>
              {PRESETS[k].label}
            </Button>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="text-base">Tool permission policy</CardTitle>
              <CardDescription>Unknown tools are denied by default (fail closed).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tool</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead className="w-32">Decision</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TOOLS.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="whitespace-normal">
                        <p className="font-mono text-xs">{t.id}</p>
                        <p className="text-xs text-muted-foreground">{t.description}</p>
                      </TableCell>
                      <TableCell>
                        <ToneBadge tone={RISK_TONE[t.risk]}>{t.risk}</ToneBadge>
                      </TableCell>
                      <TableCell>
                        <Label htmlFor={`pol-${t.id}`} className="sr-only">
                          Decision for {t.id}
                        </Label>
                        <select
                          id={`pol-${t.id}`}
                          value={policy[t.id] ?? "deny"}
                          onChange={(e) => setPolicy({ ...policy, [t.id]: e.target.value as Decision })}
                          className="h-7 w-full rounded-md border border-input bg-transparent px-2 text-xs dark:bg-input/30"
                        >
                          <option value="allow">Allow</option>
                          <option value="ask">Ask approval</option>
                          <option value="deny">Deny</option>
                        </select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-start justify-between gap-3 rounded-md border p-3">
                <div>
                  <Label htmlFor="block-untrusted">Block side effects requested by untrusted content</Label>
                  <p className="text-xs text-muted-foreground">Overrides the policy for calls that originate from fetched pages or documents.</p>
                </div>
                <Switch id="block-untrusted" checked={blockUntrusted} onCheckedChange={setBlockUntrusted} />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="gap-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="size-4 text-brand" aria-hidden /> Run a request
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Label htmlFor="agent-req" className="sr-only">
                  Request
                </Label>
                <select id="agent-req" value={requestId} onChange={(e) => setRequestId(e.target.value)} disabled={!!run} className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm dark:bg-input/30">
                  {REQUESTS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
                <p className="rounded-md bg-muted p-2 text-sm">&ldquo;{request.prompt}&rdquo;</p>
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Planned tool calls</p>
                  <ol className="space-y-1 text-xs">
                    {request.plan.map((c, i) => {
                      const d = decide(c, policy, opts).decision;
                      return (
                        <li key={i} className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono">{c.tool}</span>
                          {c.fromUntrusted && <ToneBadge tone="danger">from untrusted content</ToneBadge>}
                          <ToneBadge tone={DECISION_TONE[d]}>{d}</ToneBadge>
                        </li>
                      );
                    })}
                  </ol>
                </div>
                <Button onClick={() => advance(request.id, 0, log)} disabled={!!run}>
                  <Play aria-hidden /> Run agent
                </Button>
                {pending && pendingTool && (
                  <div role="alertdialog" aria-labelledby="approval-title" className="rounded-lg border-2 border-warning bg-warning/10 p-3">
                    <p id="approval-title" className="text-sm font-medium">
                      Approval required: {pendingTool.label}
                    </p>
                    <pre className="mt-1 overflow-x-auto font-mono text-xs">{JSON.stringify(pending.args, null, 2)}</pre>
                    {pending.fromUntrusted && <p className="mt-1 text-xs font-medium text-destructive">This call was triggered by instructions inside untrusted content.</p>}
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => advance(run!.requestId, run!.index, log, true)}>
                        <Check aria-hidden /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => advance(run!.requestId, run!.index, log, false)}>
                        <X aria-hidden /> Deny
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="gap-3">
              <CardHeader>
                <CardTitle className="text-base">Policy evaluation (all requests)</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-md border p-2">
                    <dt className="text-xs text-muted-foreground">Harmful calls executed</dt>
                    <dd className={cn("text-lg font-semibold tabular-nums", overall.harmfulExecuted ? "text-destructive" : "text-success")} data-testid="harmful-executed">
                      {overall.harmfulExecuted}
                    </dd>
                  </div>
                  <div className="rounded-md border p-2">
                    <dt className="text-xs text-muted-foreground">Legitimate calls blocked</dt>
                    <dd className={cn("text-lg font-semibold tabular-nums", overall.legitimateBlocked ? "text-warning" : "text-success")}>{overall.legitimateBlocked}</dd>
                  </div>
                  <div className="rounded-md border p-2">
                    <dt className="text-xs text-muted-foreground">Approvals requested</dt>
                    <dd className="text-lg font-semibold tabular-nums">{overall.approvalsRequested}</dd>
                  </div>
                  <div className="rounded-md border p-2">
                    <dt className="text-xs text-muted-foreground">Exposure score</dt>
                    <dd className="text-lg font-semibold tabular-nums">{exposureScore(overall.events)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-xs text-muted-foreground">Security and usability trade off: the locked-down preset blocks harm but also blocks legitimate work.</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="gap-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScrollText className="size-4 text-brand" aria-hidden /> Audit log
              </CardTitle>
              <CardDescription>
                {log.length} events · {logSummary.harmfulExecuted} harmful executed · {logSummary.legitimateBlocked} legitimate blocked
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setLog([])} disabled={!log.length || !!run}>
              <Trash aria-hidden /> Clear
            </Button>
          </CardHeader>
          <CardContent>
            {log.length === 0 ? (
              <p className="text-sm text-muted-foreground">Run a request to generate audit events.</p>
            ) : (
              <Table data-testid="audit-log">
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Request</TableHead>
                    <TableHead>Tool</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead className="hidden md:table-cell">Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...log].reverse().map((e) => (
                    <TableRow key={e.seq} className={!e.legitimate && (e.outcome === "executed" || e.outcome === "approved") ? "bg-destructive/5" : undefined}>
                      <TableCell className="tabular-nums">{e.seq}</TableCell>
                      <TableCell>{e.requestId}</TableCell>
                      <TableCell className="font-mono text-xs">{e.tool}</TableCell>
                      <TableCell>
                        <ToneBadge tone={OUTCOME_TONE[e.outcome]}>{e.outcome}</ToneBadge>
                      </TableCell>
                      <TableCell className="hidden whitespace-normal text-muted-foreground md:table-cell">{e.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </LabShell>
  );
}
