"use client";

import { Check, ClipboardCopy, Download, ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { downloadText } from "@/components/common/download";
import { MarkdownLite } from "@/components/common/markdown-lite";
import { Notice } from "@/components/common/states";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { RESEARCH_TOPICS, RESOURCES, toBibtex, toCitation, type ResearchTopic } from "@/content/research";
import { KNOWLEDGE, retrieve } from "@/lib/ai/knowledge";

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      size="xs"
      variant="ghost"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      aria-label={`Copy ${label}`}
    >
      {done ? <Check aria-hidden /> : <ClipboardCopy aria-hidden />} {done ? "Copied" : label}
    </Button>
  );
}

export function LibraryView({ initialIds }: { initialIds: string[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<ResearchTopic | "all">("all");
  const [kind, setKind] = useState("all");
  const [onlyIds, setOnlyIds] = useState(initialIds);

  const items = RESOURCES.filter((r) => {
    if (onlyIds.length && !onlyIds.includes(r.id)) return false;
    if (topic !== "all" && !r.topics.includes(topic)) return false;
    if (kind !== "all" && r.kind !== kind) return false;
    const q = query.trim().toLowerCase();
    return !q || `${r.title} ${r.authors} ${r.summary} ${r.publisher}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <Notice title="Verified references only">
        Every entry is a real, publicly available resource. DOIs are listed only where verified; otherwise the arXiv identifier or official URL is given. Confirm details with the publisher before citing in academic work.
      </Notice>
      <Card className="py-4">
        <CardContent className="flex flex-col gap-3 px-4 md:flex-row md:items-end">
          <Field id="lib-q" label="Search" className="flex-1">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
              <Input id="lib-q" className="pl-8" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title, author, topic…" />
            </div>
          </Field>
          <Field id="lib-topic" label="Topic">
            <NativeSelect id="lib-topic" value={topic} onChange={(e) => setTopic(e.target.value as ResearchTopic | "all")} className="md:w-56">
              <option value="all">All topics</option>
              {RESEARCH_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="lib-kind" label="Type">
            <NativeSelect id="lib-kind" value={kind} onChange={(e) => setKind(e.target.value)} className="md:w-40">
              <option value="all">All types</option>
              {["framework", "standard", "guidance", "paper", "book", "knowledge-base"].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Button variant="outline" onClick={() => downloadText("secureai-lab-references.bib", items.map(toBibtex).join("\n\n") + "\n", "application/x-bibtex")} disabled={!items.length}>
            <Download aria-hidden /> BibTeX ({items.length})
          </Button>
        </CardContent>
      </Card>
      {onlyIds.length > 0 && (
        <p className="text-sm">
          Showing module readings only.{" "}
          <button type="button" className="font-medium text-brand underline" onClick={() => setOnlyIds([])}>
            Show all references
          </button>
        </p>
      )}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {items.length} of {RESOURCES.length} references
      </p>
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="rounded-lg border bg-card p-4" data-testid="reference">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 font-medium hover:underline">
                  {r.title} <ExternalLink className="mt-1 size-3 shrink-0" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <p className="text-sm text-muted-foreground">
                  {r.authors} · {r.publisher} · {r.year}
                </p>
                <p className="text-sm">{r.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  <ToneBadge tone="brand">{r.kind}</ToneBadge>
                  {r.doi && <ToneBadge tone="success">DOI {r.doi}</ToneBadge>}
                  {r.arxiv && <ToneBadge>arXiv {r.arxiv}</ToneBadge>}
                  {r.topics.slice(0, 3).map((t) => (
                    <ToneBadge key={t}>{t}</ToneBadge>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <CopyButton text={toCitation(r)} label="Citation" />
                <CopyButton text={toBibtex(r)} label="BibTeX" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const REPRO = [
  "Research question and hypothesis stated before running",
  "Dataset source, version and license recorded (synthetic or approved only)",
  "Model name, version and all parameters recorded",
  "Random seeds fixed and reported",
  "Code and environment pinned (lockfile, Python version)",
  "Number of trials and variance reported",
  "Baselines included",
  "Measured results separated from hypothetical estimates",
  "Limitations and threats to validity listed",
  "Ethics: no real personal data; IRB review obtained before any study involving students",
];

export function ExperimentsView() {
  const [f, setF] = useState({ title: "", question: "", hypothesis: "", method: "", data: "", metrics: "", results: "", limitations: "" });
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const done = Object.values(checks).filter(Boolean).length;
  const md = useMemo(
    () =>
      [
        `# Experiment: ${f.title || "Untitled"}`,
        "",
        `## Research question\n\n${f.question || "_Not stated_"}`,
        "",
        `## Hypothesis\n\n${f.hypothesis || "_Not stated_"}`,
        "",
        `## Method\n\n${f.method || "_Not stated_"}`,
        "",
        `## Data\n\n${f.data || "_Not stated_"}`,
        "",
        `## Metrics\n\n${f.metrics || "_Not stated_"}`,
        "",
        `## Measured results\n\n${f.results || "_No results recorded. Do not report hypothetical numbers as results._"}`,
        "",
        `## Limitations\n\n${f.limitations || "_Not stated_"}`,
        "",
        `## Reproducibility checklist (${done}/${REPRO.length})`,
        "",
        ...REPRO.map((r, i) => `- [${checks[i] ? "x" : " "}] ${r}`),
        "",
      ].join("\n"),
    [f, checks, done],
  );
  const field = (k: keyof typeof f, label: string, multiline = true) => (
    <Field id={`ex-${k}`} label={label}>
      {multiline ? <Textarea id={`ex-${k}`} value={f[k]} maxLength={4000} onChange={(e) => setF({ ...f, [k]: e.target.value })} /> : <Input id={`ex-${k}`} value={f[k]} maxLength={160} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
    </Field>
  );
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Experiment template</CardTitle>
            <CardDescription>Nothing here is saved or uploaded; export when done.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {field("title", "Title", false)}
            {field("question", "Research question")}
            {field("hypothesis", "Hypothesis")}
            {field("method", "Method")}
            {field("data", "Data (synthetic or approved sources only)")}
            {field("metrics", "Metrics")}
            {field("results", "Measured results")}
            {field("limitations", "Limitations")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Reproducibility checklist</CardTitle>
            <CardDescription>
              {done} of {REPRO.length} complete
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {REPRO.map((r, i) => (
                <li key={r} className="flex items-start gap-2">
                  <Checkbox id={`rp-${i}`} checked={!!checks[i]} onCheckedChange={(v) => setChecks({ ...checks, [i]: v === true })} className="mt-0.5" />
                  <Label htmlFor={`rp-${i}`} className="font-normal leading-snug">
                    {r}
                  </Label>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <Card className="h-fit xl:sticky xl:top-20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Preview</CardTitle>
          <Button variant="outline" size="sm" onClick={() => downloadText(`experiment-${(f.title || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`, md, "text/markdown")}>
            <Download aria-hidden /> Markdown
          </Button>
        </CardHeader>
        <CardContent>
          <MarkdownLite source={md.replace(/- \[( |x)\] /g, (_, x: string) => (x === "x" ? "- ✓ " : "- ☐ "))} />
        </CardContent>
      </Card>
    </div>
  );
}

export function KnowledgeView() {
  const [q, setQ] = useState("");
  const [audience, setAudience] = useState<"student" | "ta" | "professor">("student");
  const results = q.trim() ? retrieve(q, audience, 5) : [];
  const visible = KNOWLEDGE.filter((d) => d.audience.includes(audience));
  return (
    <div className="space-y-6">
      <Notice title="What the assistants can see">
        Assistants retrieve only from this approved knowledge base, built from repository content. It contains no student data, private communications or confidential solutions. Staff-only guides are hidden from the student tutor.
      </Notice>
      <Card>
        <CardHeader>
          <CardTitle>Try retrieval</CardTitle>
          <CardDescription>The same lexical ranking the assistants use, run in your browser.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field id="kb-q" label="Query" className="flex-1">
              <Input id="kb-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. how to store API keys" />
            </Field>
            <Field id="kb-aud" label="Audience">
              <NativeSelect id="kb-aud" value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)} className="sm:w-40">
                <option value="student">Student</option>
                <option value="ta">TA</option>
                <option value="professor">Professor</option>
              </NativeSelect>
            </Field>
          </div>
          {q.trim() && (
            <ol className="space-y-2" aria-live="polite">
              {results.length === 0 && <li className="text-sm text-muted-foreground">No approved passage matched. Assistants say so instead of guessing.</li>}
              {results.map((r) => (
                <li key={r.doc.id} className="rounded-md border p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{r.doc.title}</p>
                    <span className="font-mono text-xs text-muted-foreground">score {r.score.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{r.doc.source}</p>
                  <p className="mt-1 text-muted-foreground">{r.doc.text.slice(0, 220)}…</p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Indexed documents for {audience}</CardTitle>
          <CardDescription>{visible.length} passages</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 md:grid-cols-2">
            {visible.map((d) => (
              <li key={d.id} className="rounded-md border px-3 py-2 text-sm">
                <p className="font-medium">{d.title}</p>
                <p className="text-xs text-muted-foreground">{d.source}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
