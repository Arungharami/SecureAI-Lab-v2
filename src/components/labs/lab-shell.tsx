"use client";

import { Maximize, Minimize, RotateCcw, ShieldCheck, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { KnowledgeCheckItem } from "@/components/learning/knowledge-check";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { KnowledgeCheck } from "@/content/curriculum";
import { cn } from "cn";

export interface LabMeta {
  href: string;
  overview: string;
  objectives: string[];
  safety: string[];
  reproducibility: string[];
  defenses: string[];
  checks: KnowledgeCheck[];
}

/**
 * Common structure for every laboratory: overview, objectives, the interactive
 * experiment, defensive recommendations, a knowledge check, safety boundaries,
 * reproducibility notes, reset and full-screen mode.
 */
export function LabShell({ meta, onReset, children }: { meta: LabMeta; onReset: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    const onChange = () => setFocus(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus]);

  async function toggleFocus() {
    if (focus) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setFocus(false);
      return;
    }
    // Prefer the Fullscreen API; fall back to a fixed overlay if unavailable or denied.
    try {
      if (ref.current?.requestFullscreen) {
        await ref.current.requestFullscreen();
        return;
      }
    } catch {
      /* fall through */
    }
    setFocus(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        href={meta.href}
        description={meta.overview}
        actions={
          <>
            <Button variant="outline" onClick={onReset}>
              <RotateCcw aria-hidden /> Reset lab
            </Button>
            <Button variant="outline" onClick={toggleFocus} aria-pressed={focus}>
              {focus ? <Minimize aria-hidden /> : <Maximize aria-hidden />} {focus ? "Exit full screen" : "Full screen"}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="size-4 text-brand" aria-hidden /> Learning objectives
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {meta.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-brand" aria-hidden /> Safety boundaries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {meta.safety.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section
        ref={ref}
        aria-label="Experiment"
        className={cn("rounded-xl border bg-background", focus ? "fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6" : "p-4 sm:p-5", "[&:fullscreen]:overflow-y-auto [&:fullscreen]:p-6")}
      >
        {focus && (
          <div className="mb-4 flex justify-end">
            <Button variant="outline" size="sm" onClick={toggleFocus}>
              <Minimize aria-hidden /> Exit full screen (Esc)
            </Button>
          </div>
        )}
        {children}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Defensive recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {meta.defenses.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reproducibility</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {meta.reproducibility.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="kc-heading" className="space-y-3">
        <h2 id="kc-heading" className="text-lg font-semibold">
          Knowledge check
        </h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {meta.checks.map((c, i) => (
            <KnowledgeCheckItem key={c.id} check={c} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
