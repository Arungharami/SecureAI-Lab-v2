"use client";

import { ChevronLeft, ChevronRight, ClipboardCopy, Download, Printer, RefreshCw } from "lucide-react";
import { useState } from "react";
import { downloadText } from "@/components/common/download";
import { logAudit } from "@/lib/audit/store";
import { MarkdownLite } from "@/components/common/markdown-lite";
import { Notice } from "@/components/common/states";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { sessionsInWeek, sessionsToCsv } from "@/lib/ta/hours";
import { buildWeeklyReport, reportToMarkdown } from "@/lib/ta/report";
import { addDaysToKey, formatWeekRange, weekKey } from "@/lib/time";
import { useTa } from "./workspace";

export function ReportsView() {
  const { state, set } = useTa();
  const tz = state.settings.timeZone;
  const [week, setWeek] = useState(() => weekKey(new Date(), tz));
  const [copied, setCopied] = useState(false);
  const draft = state.reportDrafts[week];

  function generate() {
    if (draft && !window.confirm("Replace the current draft with a freshly generated one? Your edits will be lost.")) return;
    const markdown = reportToMarkdown(buildWeeklyReport(state, week), state.mode === "demo" ? "Teaching Assistant (demo)" : "Teaching Assistant");
    set((s) => ({ ...s, reportDrafts: { ...s.reportDrafts, [week]: { markdown, reviewed: false, updatedAt: new Date().toISOString() } } }));
  }

  function edit(markdown: string) {
    // Any edit clears the review confirmation: the final text must be reviewed.
    set((s) => ({ ...s, reportDrafts: { ...s.reportDrafts, [week]: { markdown, reviewed: false, updatedAt: new Date().toISOString() } } }));
  }

  function setReviewed(reviewed: boolean) {
    set((s) => ({ ...s, reportDrafts: { ...s.reportDrafts, [week]: { ...s.reportDrafts[week], reviewed } } }));
  }

  const reviewed = !!draft?.reviewed;
  const taskTitles = Object.fromEntries(state.tasks.map((t) => [t.id, t.title]));

  return (
    <div className="space-y-5">
      <Card className="no-print">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Week of {formatWeekRange(week)}</CardTitle>
            <CardDescription>Generate a draft from your tasks, hours, lab status and anonymous support topics.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" onClick={() => setWeek(addDaysToKey(week, -7))} aria-label="Previous week">
              <ChevronLeft aria-hidden />
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => setWeek(addDaysToKey(week, 7))} aria-label="Next week">
              <ChevronRight aria-hidden />
            </Button>
            <Button onClick={generate}>
              <RefreshCw aria-hidden /> {draft ? "Regenerate" : "Generate draft"}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {!draft ? (
        <Notice title="No draft for this week yet">Generate a draft, edit it, confirm you have reviewed it, then copy, download or print it yourself. Nothing is ever sent automatically.</Notice>
      ) : (
        <>
          <Tabs defaultValue="edit" className="no-print">
            <TabsList>
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit">
              <Label htmlFor="report-md" className="sr-only">
                Report Markdown
              </Label>
              <Textarea id="report-md" value={draft.markdown} onChange={(e) => edit(e.target.value)} className="min-h-[28rem] font-mono text-xs leading-relaxed" maxLength={50000} />
            </TabsContent>
            <TabsContent value="preview">
              <Card>
                <CardContent>
                  <MarkdownLite source={draft.markdown} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Card className="no-print">
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <Checkbox id="reviewed" checked={reviewed} onCheckedChange={(v) => setReviewed(v === true)} className="mt-0.5" />
                <Label htmlFor="reviewed" className="font-normal leading-snug">
                  I have reviewed this report for accuracy and confirmed it contains no student names, grades or private communications.
                </Label>
              </div>
              <div className="flex flex-wrap gap-2">
                <ToneBadge tone={reviewed ? "success" : "warning"}>{reviewed ? "Reviewed" : "Review required"}</ToneBadge>
                <Button
                  variant="outline"
                  disabled={!reviewed}
                  onClick={async () => {
                    await navigator.clipboard.writeText(draft.markdown);
                    logAudit("ta", "Weekly report copied", week);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  <ClipboardCopy aria-hidden /> {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="outline" disabled={!reviewed} onClick={() => {
                    downloadText(`ta-weekly-report-${week}.md`, draft.markdown, "text/markdown");
                    logAudit("ta", "Weekly report exported (Markdown)", week);
                  }}>
                  <Download aria-hidden /> Markdown
                </Button>
                <Button variant="outline" disabled={!reviewed} onClick={() => {
                    downloadText(`ta-hours-week-${week}.csv`, sessionsToCsv(sessionsInWeek(state.sessions, week, tz), taskTitles, tz), "text/csv");
                    logAudit("ta", "Weekly hours exported (CSV)", week);
                  }}>
                  <Download aria-hidden /> Hours CSV
                </Button>
                <Button disabled={!reviewed} onClick={() => window.print()}>
                  <Printer aria-hidden /> Print / PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="print-only">
            <MarkdownLite source={draft.markdown} />
          </div>
        </>
      )}
    </div>
  );
}
