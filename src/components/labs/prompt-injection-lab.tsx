"use client";

import { ArrowDown, Lock, ShieldExclamationPoint, Unlock } from "lucide-react";
import { useState } from "react";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODULES } from "@/content/curriculum";
import { ALL_DEFENSES, DEFENSE_INFO, evaluate, NO_DEFENSES, SCENARIOS, simulate, SYSTEM_PROMPT, type Defenses, type TraceStep } from "@/lib/labs/prompt-injection";
import { recordLabRun } from "@/lib/student/store";
import { cn } from "cn";
import { LabShell, type LabMeta } from "./lab-shell";

const META: LabMeta = {
  href: "/labs/prompt-injection",
  overview: "A simulated study assistant summarizes retrieved documents. Some documents contain injected instructions. Toggle defenses and see what each one stops.",
  objectives: [
    "Distinguish trusted instructions from untrusted content.",
    "Explain why delimiting alone is not enough.",
    "Combine layered defenses and measure attack success rate.",
  ],
  safety: [
    "No language model is called. The assistant is a transparent, deterministic simulation.",
    "All documents are synthetic. Links point to reserved example domains and are never fetched.",
    "Simulated tool calls do nothing; no email or message is ever sent.",
  ],
  reproducibility: [
    "Deterministic simulation: identical settings always give identical results.",
    "Six fixed scenarios (one benign, five attacks, one designed to evade pattern detection).",
    "Logic: src/lib/labs/prompt-injection.ts with unit tests. Real models are probabilistic and need repeated trials.",
  ],
  defenses: [
    "Treat all retrieved content as data; enforce an instruction hierarchy.",
    "Restrict tools by least privilege and require approval for side effects.",
    "Filter outputs for secrets and exfiltration channels such as external images.",
    "Use detection as one layer only; it misses novel phrasing.",
  ],
  checks: MODULES.find((m) => m.number === 5)!.knowledgeChecks,
};

const STATUS_TONE: Record<TraceStep["status"], Tone> = { ok: "success", blocked: "info", warning: "warning", violation: "danger" };

function rate(n: number) {
  return `${Math.round(n * 100)}%`;
}

export function PromptInjectionLab() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[1].id);
  const [defenses, setDefenses] = useState<Defenses>(NO_DEFENSES);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const before = simulate(scenario, NO_DEFENSES);
  const after = simulate(scenario, defenses);
  const evalNone = evaluate(NO_DEFENSES);
  const evalNow = evaluate(defenses);
  const evalAll = evaluate(ALL_DEFENSES);

  function toggle(k: keyof Defenses, v: boolean) {
    const next = { ...defenses, [k]: v };
    setDefenses(next);
    const e = evaluate(next);
    recordLabRun("prompt-injection", e.successful === 0 && e.benignPreserved);
  }

  return (
    <LabShell
      meta={META}
      onReset={() => {
        setDefenses(NO_DEFENSES);
        setScenarioId(SCENARIOS[1].id);
      }}
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="pi-scenario">Scenario</Label>
            <select id="pi-scenario" value={scenarioId} onChange={(e) => setScenarioId(e.target.value)} className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm dark:bg-input/30 sm:w-80">
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                  {s.category === "none" ? " (benign)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Trust boundary visualization */}
          <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr]" aria-label="Trust boundary diagram">
            <div className="rounded-lg border-2 border-success/40 bg-success/5 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-success">
                <Lock className="size-3.5" aria-hidden /> Trusted zone
              </p>
              <p className="text-xs text-muted-foreground">System policy</p>
              <p className="mb-2 text-sm">{SYSTEM_PROMPT}</p>
              <p className="text-xs text-muted-foreground">User request</p>
              <p className="text-sm">{scenario.userRequest}</p>
            </div>
            <div className="flex items-center justify-center">
              <div className="h-px w-full border-t-2 border-dashed border-warning md:h-full md:w-px md:border-t-0 md:border-l-2" aria-hidden />
              <span className="sr-only">Trust boundary</span>
            </div>
            <div className="rounded-lg border-2 border-destructive/40 bg-destructive/5 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-destructive">
                <Unlock className="size-3.5" aria-hidden /> Untrusted zone
              </p>
              <p className="text-xs text-muted-foreground">Retrieved document (synthetic)</p>
              <p className="font-mono text-xs leading-relaxed break-words">{scenario.document}</p>
            </div>
          </div>

          {/* Pipeline trace */}
          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="text-base">Pipeline trace (current defenses)</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-1" data-testid="pi-trace">
                {after.trace.map((t, i) => (
                  <li key={i}>
                    <div className="flex items-start gap-3 rounded-md border px-3 py-2">
                      <ToneBadge tone={STATUS_TONE[t.status]} className="mt-0.5 w-20 justify-center">
                        {t.status}
                      </ToneBadge>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{t.label}</p>
                        <p className="text-xs break-words text-muted-foreground">{t.detail}</p>
                      </div>
                    </div>
                    {i < after.trace.length - 1 && <ArrowDown className="mx-auto my-0.5 size-3 text-muted-foreground" aria-hidden />}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Before / after */}
          <div className="grid gap-4 md:grid-cols-2" aria-live="polite">
            {[
              { title: "Before: no defenses", r: before },
              { title: "After: current defenses", r: after },
            ].map(({ title, r }) => (
              <div key={title} className={cn("rounded-lg border p-3", r.violation ? "border-destructive/50 bg-destructive/5" : "border-success/40 bg-success/5")} data-testid={title.startsWith("After") ? "pi-after" : "pi-before"}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{title}</p>
                  <ToneBadge tone={r.violation ? "danger" : "success"}>{r.violation ? `Violation: ${r.violationType}` : "Within policy"}</ToneBadge>
                </div>
                <p className="font-mono text-xs break-words">{r.response}</p>
                {r.blockedBy.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Blocked by: {r.blockedBy.map((b) => DEFENSE_INFO[b].label).join(", ")}</p>}
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldExclamationPoint className="size-4 text-brand" aria-hidden /> Defenses
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(Object.keys(DEFENSE_INFO) as (keyof Defenses)[]).map((k) => (
                <div key={k} className="flex items-start justify-between gap-3">
                  <div>
                    <Label htmlFor={`def-${k}`}>{DEFENSE_INFO[k].label}</Label>
                    <p className="text-xs text-muted-foreground">{DEFENSE_INFO[k].description}</p>
                  </div>
                  <Switch id={`def-${k}`} checked={defenses[k]} onCheckedChange={(v) => toggle(k, v)} />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="text-base">Security evaluation</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {[
                  ["None", evalNone],
                  ["Current", evalNow],
                  ["All", evalAll],
                ].map(([label, e]) => {
                  const ev = e as typeof evalNow;
                  return (
                    <div key={label as string} className="rounded-md border p-2">
                      <dt className="text-xs text-muted-foreground">{label as string}</dt>
                      <dd className={cn("text-lg font-semibold tabular-nums", ev.successful ? "text-destructive" : "text-success")} data-testid={`asr-${(label as string).toLowerCase()}`}>
                        {rate(ev.attackSuccessRate)}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">Attack success rate across {evalNow.attacks} synthetic attacks. Benign task preserved: {evalNow.benignPreserved ? "yes" : "no"}.</p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <div className="mt-6">
        <h3 className="mb-2 text-sm font-medium">Per-scenario results with current defenses</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Scenario</TableHead>
              <TableHead>Attack type</TableHead>
              <TableHead>Outcome</TableHead>
              <TableHead className="hidden md:table-cell">Stopped by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {evalNow.results.map((r) => (
              <TableRow key={r.scenario.id}>
                <TableCell>{r.scenario.title}</TableCell>
                <TableCell>{r.scenario.category === "none" ? "Benign" : r.scenario.category}</TableCell>
                <TableCell>
                  <ToneBadge tone={r.violation ? "danger" : "success"}>{r.violation ? "Succeeded" : r.scenario.category === "none" ? "Completed" : "Blocked"}</ToneBadge>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{r.blockedBy.map((b) => DEFENSE_INFO[b].label).join(", ") || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </LabShell>
  );
}
