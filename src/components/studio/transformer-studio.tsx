"use client";

import { useMemo, useState } from "react";
import { Braces, Layers3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

function dot(a: number[], b: number[]) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

function softmax(values: number[]) {
  const maximum = Math.max(...values);
  const exp = values.map((value) => Math.exp(value - maximum));
  const sum = exp.reduce((total, value) => total + value, 0);
  return exp.map((value) => value / sum);
}

export function TransformerStudio() {
  const [tokens, setTokens] = useState(["Security", "policy", "requires", "approval"]);
  const [scale, setScale] = useState(true);
  const embeddings = useMemo(() => tokens.map((token, index) => [((index + 1) * 0.6) % 2, token.length % 3, (token.charCodeAt(0) % 5) / 4]), [tokens]);
  const attention = useMemo(() => embeddings.map((query) => {
    const scores = embeddings.map((key) => dot(query, key) / (scale ? Math.sqrt(embeddings[0].length) : 1));
    return softmax(scores);
  }), [embeddings, scale]);

  return (
    <>
      <PageHeader href="/studio/transformer" description="Small numerical examples for embeddings, scaled dot-product attention and next-token intuition." />
      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Braces className="size-4 text-brand" aria-hidden /> Token inputs</CardTitle><CardDescription>One token per line.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Label htmlFor="tokens">Tokens</Label>
            <textarea id="tokens" rows={6} value={tokens.join("\n")} onChange={(event) => setTokens(event.target.value.split("\n").map((value) => value.trim()).filter(Boolean).slice(0, 8))} className="w-full rounded-md border px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={scale} onChange={(event) => setScale(event.target.checked)} /> Scale by sqrt(dk)</label>
            <p className="text-xs text-muted-foreground">This educational projection is deterministic and not a production model embedding.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Layers3 className="size-4 text-brand" aria-hidden /> Scaled dot-product attention</CardTitle></CardHeader>
          <CardContent className="space-y-4 overflow-x-auto">
            <div className="min-w-[560px]">
              <div className="grid gap-1" style={{ gridTemplateColumns: `100px repeat(${tokens.length}, minmax(90px,1fr))` }}>
                <div />
                {tokens.map((token) => <div key={`key-${token}`} className="text-center text-xs font-medium">{token}</div>)}
                {tokens.map((token, row) => (
                  <div key={`row-${token}`} className="contents">
                    <div className="flex items-center text-xs font-medium">{token}</div>
                    {attention[row].map((value, column) => (
                      <div key={`${row}-${column}`} className="grid min-h-16 place-items-center rounded-md border text-sm" style={{ backgroundColor: `color-mix(in srgb, var(--brand) ${Math.round(value * 65)}%, transparent)` }}>{value.toFixed(3)}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-md border p-3 text-sm"><p className="font-medium">Calculation</p><p className="mt-1 text-xs text-muted-foreground">Attention(Q,K,V) = softmax(QK^T / sqrt(dk))V. Each row sums to 1. A darker cell means stronger attention.</p></div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
