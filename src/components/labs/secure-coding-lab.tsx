"use client";

import { CircleCheck, CircleX, Play } from "lucide-react";
import { useState } from "react";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODULES } from "@/content/curriculum";
import { runSuite, SCENARIOS, type Outcome, type ScenarioId, type TestResult } from "@/lib/labs/secure-coding";
import { recordLabRun } from "@/lib/student/store";
import { cn } from "cn";
import { LabShell, type LabMeta } from "./lab-shell";

const META: LabMeta = {
  href: "/labs/secure-coding",
  overview: "Compare unsafe and improved implementations of four common patterns. Inputs are analyzed as text; nothing is executed.",
  objectives: [
    "Recognize injection, XSS, path traversal and mass-assignment weaknesses.",
    "Explain why parameterization, encoding and allowlists work.",
    "Use test cases to show a control blocks attacks and still accepts valid input.",
  ],
  safety: [
    "All inputs are synthetic or typed by you and treated as plain strings.",
    "No database, filesystem or browser rendering is used: outcomes are simulated.",
    "Runs entirely in your browser. Nothing is sent to a server.",
  ],
  reproducibility: [
    "Deterministic: the same input always yields the same outcome.",
    "Logic: src/lib/labs/secure-coding.ts, covered by unit tests in tests/unit/labs.test.ts.",
    "Version: lab v1.0.0, released with SecureAI Lab v1.0.0.",
  ],
  defenses: [
    "Parameterize queries; never build SQL from strings.",
    "Encode output for its context and add a Content Security Policy.",
    "Map identifiers to files or allowlist names; verify resolved paths.",
    "Validate on the server with strict schemas; set privileged fields server-side.",
  ],
  checks: MODULES.find((m) => m.number === 7)!.knowledgeChecks.concat(MODULES.find((m) => m.number === 6)!.knowledgeChecks),
};

function OutcomePanel({ title, outcome, tone }: { title: string; outcome: Outcome; tone: "unsafe" | "safe" }) {
  return (
    <div className={cn("rounded-lg border p-3", outcome.compromised ? "border-destructive/50 bg-destructive/5" : "border-success/40 bg-success/5")} data-testid={`outcome-${tone}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{title}</p>
        <ToneBadge tone={outcome.compromised ? "danger" : "success"}>{outcome.compromised ? "Compromised" : "Safe"}</ToneBadge>
      </div>
      <pre className="overflow-x-auto rounded bg-muted p-2 font-mono text-xs whitespace-pre-wrap break-all">{outcome.output}</pre>
      {outcome.detail && <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 font-mono text-xs whitespace-pre-wrap">{outcome.detail}</pre>}
      <p className="mt-2 text-sm text-muted-foreground">{outcome.verdict}</p>
    </div>
  );
}

export function SecureCodingLab() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("sql");
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const [input, setInput] = useState(scenario.tests[0].input);
  const [suite, setSuite] = useState<TestResult[] | null>(null);

  function select(id: ScenarioId) {
    const s = SCENARIOS.find((x) => x.id === id)!;
    setScenarioId(id);
    setInput(s.tests[0].input);
    setSuite(null);
  }

  function reset() {
    select("sql");
  }

  function runAll() {
    const results = runSuite(scenario);
    setSuite(results);
    recordLabRun("secure-coding", results.every((r) => r.safePass));
  }

  return (
    <LabShell meta={META} onReset={reset}>
      <div className="space-y-5">
        <div role="tablist" aria-label="Scenario" className="flex flex-wrap gap-2">
          {SCENARIOS.map((s) => (
            <Button key={s.id} role="tab" aria-selected={s.id === scenarioId} variant={s.id === scenarioId ? "default" : "outline"} size="sm" onClick={() => select(s.id)}>
              {s.title}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{scenario.weakness}</span>
          <ToneBadge>{scenario.cwe}</ToneBadge>
          <span className="text-muted-foreground">{scenario.context}</span>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-destructive">Unsafe pattern</p>
            <pre className="overflow-x-auto rounded-lg border bg-muted/60 p-3 font-mono text-xs leading-relaxed">{scenario.unsafeCode}</pre>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-success">Improved pattern</p>
            <pre className="overflow-x-auto rounded-lg border bg-muted/60 p-3 font-mono text-xs leading-relaxed">{scenario.safeCode}</pre>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-input">{scenario.inputLabel}</Label>
          <Input id="lab-input" value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} className="font-mono" spellCheck={false} />
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-muted-foreground">Synthetic inputs:</span>
            {scenario.tests.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => setInput(t.input)}
                className={cn("rounded-full border px-2 py-0.5 text-xs hover:bg-muted", t.malicious ? "border-destructive/40" : "border-success/40")}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2" aria-live="polite">
          <OutcomePanel title="Unsafe implementation" outcome={scenario.unsafe(input)} tone="unsafe" />
          <OutcomePanel title="Improved implementation" outcome={scenario.safe(input)} tone="safe" />
        </div>

        <div className="space-y-3">
          <Button onClick={runAll}>
            <Play aria-hidden /> Run test suite
          </Button>
          {suite && (
            <div className="space-y-2">
              <p role="status" className="text-sm">
                Improved implementation passed <strong>{suite.filter((r) => r.safePass).length}</strong> of {suite.length} tests. Unsafe implementation was compromised by{" "}
                <strong>{suite.filter((r) => r.unsafe.compromised).length}</strong> inputs.
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Unsafe</TableHead>
                    <TableHead>Improved</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suite.map((r) => (
                    <TableRow key={r.test.label}>
                      <TableCell>{r.test.label}</TableCell>
                      <TableCell>{r.test.malicious ? "Attack" : "Valid"}</TableCell>
                      <TableCell>
                        <ToneBadge tone={r.unsafe.compromised ? "danger" : "success"}>{r.unsafe.compromised ? "Compromised" : "Unchanged"}</ToneBadge>
                      </TableCell>
                      <TableCell>
                        <span className={cn("inline-flex items-center gap-1 text-sm", r.safePass ? "text-success" : "text-destructive")}>
                          {r.safePass ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
                          {r.safePass ? "Pass" : "Fail"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {scenario.id === "sql" && (
                <p className="text-xs text-muted-foreground">Note: the valid input &ldquo;O&apos;Brien Hall&rdquo; also breaks the unsafe query. String-built SQL fails legitimate users, not only attackers.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </LabShell>
  );
}
