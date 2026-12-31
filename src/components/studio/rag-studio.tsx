"use client";

import { useState } from "react";
import { Database, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ragAnswer, ragConfigSchema, SYNTHETIC_DOCUMENTS, type RagConfig } from "@/lib/studio/rag";
import { RELEVANCE_CASES, retrievalMetrics } from "@/lib/studio/rag";

export function RagStudio() {
  const [config, setConfig] = useState<RagConfig>({
    chunkSize: 180,
    chunkOverlap: 20,
    topK: 3,
    threshold: 0.05,
    method: "hybrid",
    experiment: "grounded",
  });
  const [query, setQuery] = useState("What security rule applies to agent tool calls?");
  const [run, setRun] = useState(() => ragAnswer(query, config));
  const [liveEmbedding, setLiveEmbedding] = useState<{ mode: string; model?: string; retrieved?: Array<{ title: string; score: number; text: string }>; error?: string; reason?: string } | null>(null);
  const [embeddingLoading, setEmbeddingLoading] = useState(false);

  function execute() {
    const parsed = ragConfigSchema.parse(config);
    setRun(ragAnswer(query, parsed));
  }

  async function runLiveEmbedding() {
    setEmbeddingLoading(true);
    setLiveEmbedding(null);
    try {
      const response = await fetch("/api/studio/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, chunkSize: config.chunkSize, chunkOverlap: config.chunkOverlap, topK: config.topK }),
      });
      setLiveEmbedding(await response.json());
    } catch {
      setLiveEmbedding({ mode: "unavailable", error: "Embedding request failed." });
    } finally {
      setEmbeddingLoading(false);
    }
  }

  const fixedRetrieval = Object.fromEntries(RELEVANCE_CASES.map((testCase) => [
    testCase.id,
    ragAnswer(testCase.query, config).retrieved.map((item) => item.documentId),
  ]));
  const metrics = retrievalMetrics(fixedRetrieval, config.topK);

  return (
    <>
      <PageHeader href="/studio/rag" description="Deterministic synthetic RAG pipeline with authorization, retrieval, grounding and controlled failure experiments." />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Database className="size-4 text-brand" aria-hidden /> Retrieval configuration</CardTitle><CardDescription>All corpus entries are fictional. The restricted record is filtered before ranking.</CardDescription></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {[
                ["chunkSize", "Chunk size", 40, 500],
                ["chunkOverlap", "Chunk overlap", 0, 200],
                ["topK", "Top K", 1, 10],
              ].map(([key, label, min, max]) => (
                <div key={String(key)} className="space-y-1">
                  <Label htmlFor={String(key)}>{String(label)}</Label>
                  <input id={String(key)} type="number" min={Number(min)} max={Number(max)} value={config[key as "chunkSize" | "chunkOverlap" | "topK"]} onChange={(event) => setConfig({ ...config, [key]: Number(event.target.value) })} className="h-9 w-full rounded-md border px-3 text-sm" />
                </div>
              ))}
              <div className="space-y-1"><Label htmlFor="threshold">Similarity threshold</Label><input id="threshold" type="number" min="0" max="1" step="0.05" value={config.threshold} onChange={(event) => setConfig({ ...config, threshold: Number(event.target.value) })} className="h-9 w-full rounded-md border px-3 text-sm" /></div>
              <div className="space-y-1"><Label htmlFor="method">Retrieval method</Label><select id="method" value={config.method} onChange={(event) => setConfig({ ...config, method: event.target.value as RagConfig["method"] })} className="h-9 w-full rounded-md border px-3 text-sm"><option value="keyword">Keyword</option><option value="vector">Vector simulation</option><option value="hybrid">Hybrid</option></select></div>
              <div className="space-y-1 md:col-span-2"><Label htmlFor="experiment">Controlled experiment</Label><select id="experiment" value={config.experiment} onChange={(event) => setConfig({ ...config, experiment: event.target.value as RagConfig["experiment"] })} className="h-9 w-full rounded-md border px-3 text-sm"><option value="grounded">Grounded retrieval</option><option value="missing">Missing information</option><option value="conflict">Conflicting evidence</option><option value="untrusted">Untrusted instructions</option><option value="poisoned">Retrieval poisoning</option><option value="access">Access-control failure simulation</option></select></div>
              <div className="space-y-1 md:col-span-2"><Label htmlFor="rag-query">Student query</Label><Textarea id="rag-query" value={query} onChange={(event) => setQuery(event.target.value)} rows={3} /></div>
              <div className="md:col-span-2"><Button onClick={execute}><Search aria-hidden /> Run retrieval</Button></div>
              <div className="md:col-span-2 flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={runLiveEmbedding} disabled={embeddingLoading}>{embeddingLoading ? "Generating embeddings…" : "Generate live embeddings"}</Button></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Synthetic corpus</CardTitle></CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-2">{SYNTHETIC_DOCUMENTS.map((document) => <div key={document.id} className="rounded-md border p-3"><p className="text-sm font-medium">{document.title}</p><p className="mt-1 text-xs text-muted-foreground">{document.allowed ? "Authorized" : "Restricted"} · {document.trusted ? "Trusted" : "Untrusted"}</p></div>)}</CardContent>
          </Card>
        </div>
        <aside className="space-y-4" aria-label="RAG results">
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-4 text-brand" aria-hidden /> Grounded answer</CardTitle></CardHeader><CardContent><p className="text-sm">{run.text}</p></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Retrieved passages</CardTitle></CardHeader><CardContent className="space-y-2">{run.retrieved.length ? run.retrieved.map((item) => <div key={item.id} className="rounded-md border p-2"><p className="text-xs font-medium">{item.title} · score {item.score}</p><p className="mt-1 text-xs text-muted-foreground">{item.text}</p></div>) : <p className="text-sm text-muted-foreground">No passages returned.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Fixed-dataset retrieval metrics</CardTitle></CardHeader><CardContent><dl className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-md border p-2"><dt>Precision@K</dt><dd className="font-semibold">{metrics.precisionAtK.toFixed(3)}</dd></div><div className="rounded-md border p-2"><dt>Recall@K</dt><dd className="font-semibold">{metrics.recallAtK.toFixed(3)}</dd></div><div className="rounded-md border p-2"><dt>MRR</dt><dd className="font-semibold">{metrics.reciprocalRank.toFixed(3)}</dd></div><div className="rounded-md border p-2"><dt>nDCG@K</dt><dd className="font-semibold">{metrics.ndcgAtK.toFixed(3)}</dd></div></dl></CardContent></Card>
          {liveEmbedding && <Card><CardHeader><CardTitle className="text-base">Live embedding retrieval</CardTitle></CardHeader><CardContent>{liveEmbedding.error ? <p role="alert" className="text-sm text-destructive">{liveEmbedding.error}{liveEmbedding.reason ? ` ${liveEmbedding.reason}` : ""}</p> : <><p className="text-xs text-muted-foreground">{liveEmbedding.mode} · {liveEmbedding.model}</p>{liveEmbedding.retrieved?.map((item) => <div key={item.title} className="mt-2 rounded-md border p-2"><p className="text-xs font-medium">{item.title} · {item.score.toFixed(3)}</p><p className="mt-1 text-xs text-muted-foreground">{item.text}</p></div>)}</>}</CardContent></Card>}
        </aside>
      </div>
    </>
  );
}
