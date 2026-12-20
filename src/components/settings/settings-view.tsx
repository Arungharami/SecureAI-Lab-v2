"use client";

import { DatabaseBackup, Download, RotateCcw, Save, Sparkles, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { downloadText } from "@/components/common/download";
import { Notice } from "@/components/common/states";
import { ThemeToggle } from "@/components/layout/theme";
import { ToneBadge } from "@/components/layout/status-badge";
import { useTa } from "@/components/ta/workspace";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { logAudit } from "@/lib/audit/store";
import { buildBackup, parseBackup, type Backup } from "@/lib/backup";
import { professorStore } from "@/lib/professor/store";
import { studentStore } from "@/lib/student/store";
import { readinessStore } from "@/lib/ta/readiness-store";
import { allocationTotal } from "@/lib/ta/hours";
import { WORK_CATEGORIES, type Allocation, type WorkCategoryId } from "@/lib/ta/schema";
import { demoState, emptyState } from "@/lib/ta/seed";
import { taStore } from "@/lib/ta/store";
import { DEFAULT_TIMEZONE } from "@/lib/time";

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "Europe/London",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "UTC",
];

type Pending = { title: string; body: string; confirm: string; run: () => void } | null;

function ConfirmDialog({ pending, onClose }: { pending: Pending; onClose: () => void }) {
  return (
    <Dialog open={pending !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{pending?.title}</DialogTitle>
          <DialogDescription>{pending?.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => {
              pending?.run();
              onClose();
            }}
          >
            {pending?.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function exportBackup(label: string) {
  const ta = taStore.get();
  if (!ta) return;
  const backup = buildBackup({ ta, student: studentStore.get(), professorDemo: professorStore.get(), readiness: readinessStore.get() });
  downloadText(`secureai-lab-backup-${backup.exportedAt.slice(0, 10)}.json`, JSON.stringify(backup, null, 2), "application/json");
  logAudit("data", "Backup exported", label);
}

function AllocationForm({ saved, onSaved }: { saved: string | null; onSaved: (m: string | null) => void }) {
  const { state, set } = useTa();
  const [weekly, setWeekly] = useState(String(state.settings.weeklyAllocationHours));
  const [alloc, setAlloc] = useState<Allocation>({ ...state.settings.allocation });
  const [tz, setTz] = useState(state.settings.timeZone);
  const weeklyNum = Number(weekly);
  const weeklyError = !Number.isFinite(weeklyNum) || weeklyNum < 1 || weeklyNum > 40 ? "Enter between 1 and 40 hours." : null;
  const sum = allocationTotal(alloc);
  const mismatch = !weeklyError && Math.abs(sum - weeklyNum) > 0.001;
  const timezones = TIMEZONES.includes(tz) ? TIMEZONES : [tz, ...TIMEZONES];

  function saveSettings() {
    if (weeklyError) return;
    set((s) => ({ ...s, settings: { timeZone: tz, weeklyAllocationHours: weeklyNum, allocation: alloc } }));
    logAudit("settings", "Allocation and timezone updated", `${weeklyNum} h/week, ${tz}`);
    onSaved("Settings saved.");
    setTimeout(() => onSaved(null), 2500);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Weekly allocation</CardTitle>
        <CardDescription>
          Your planned split of TA hours. Warnings in the worklog trigger at 80%, 90% and 100% of the weekly total. Confirm the split with
          the professor; these defaults are a proposal.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="weekly" label="Weekly TA hours" error={weeklyError}>
            <Input
              id="weekly"
              type="number"
              min={1}
              max={40}
              step={0.5}
              value={weekly}
              onChange={(e) => setWeekly(e.target.value)}
              aria-invalid={!!weeklyError}
              aria-describedby={weeklyError ? "weekly-error" : undefined}
            />
          </Field>
          <Field id="tz" label="Time zone" hint="Weeks start Monday 00:00 in this zone.">
            <NativeSelect id="tz" value={tz} onChange={(e) => setTz(e.target.value)} aria-describedby="tz-hint">
              {timezones.map((z) => (
                <option key={z} value={z}>
                  {z}
                  {z === DEFAULT_TIMEZONE ? " (FAU, default)" : ""}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">Hours per category</legend>
          {WORK_CATEGORIES.map((c) => (
            <Field key={c.id} id={`alloc-${c.id}`} label={c.label}>
              <Input
                id={`alloc-${c.id}`}
                type="number"
                min={0}
                max={40}
                step={0.5}
                value={alloc[c.id as WorkCategoryId] ?? 0}
                onChange={(e) => {
                  const v = Math.min(40, Math.max(0, Number(e.target.value) || 0));
                  setAlloc((a) => ({ ...a, [c.id]: v }));
                }}
              />
            </Field>
          ))}
        </fieldset>
        <p className="text-sm" aria-live="polite">
          Category total: <span className="font-medium tabular-nums">{sum} h</span>
          {mismatch && <span className="text-warning"> · differs from the weekly total of {weeklyNum} h</span>}
        </p>
      </CardContent>
      <CardFooter className="gap-3">
        <Button onClick={saveSettings} disabled={!!weeklyError}>
          <Save aria-hidden /> Save
        </Button>
        <span role="status" className="text-sm text-success">
          {saved}
        </span>
      </CardFooter>
    </Card>
  );
}

export function SettingsView() {
  const { state } = useTa();
  const [saved, setSaved] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importReady, setImportReady] = useState<Backup | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    setImportError(null);
    setImportReady(null);
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) setImportError(result.error);
    else setImportReady(result.backup);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="max-w-4xl space-y-6">
      <ConfirmDialog pending={pending} onClose={() => setPending(null)} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            Workspace mode <ToneBadge tone={state.mode === "demo" ? "info" : "success"}>{state.mode === "demo" ? "Demo data" : "Personal"}</ToneBadge>
          </CardTitle>
          <CardDescription>
            Everything is stored in this browser&apos;s local storage only. Clearing site data, switching browsers or using private browsing
            loses it, so export backups regularly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Notice tone="warning" title="Personal tracker, not an official record">
            This is a supplemental tracker, not a payroll or official timekeeping system. Do not enter student names, IDs, grades or private
            correspondence. Keep independent development time for this prototype separate from TA hours unless the professor authorizes it.
          </Notice>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              setPending({
                title: "Start a clean personal workspace?",
                body: "This replaces all TA data in this browser (tasks, sessions, reports, timer) with an empty workspace. Export a backup first if you need the current data.",
                confirm: "Start clean workspace",
                run: () => {
                  taStore.reset(emptyState("personal"));
                  logAudit("data", "Clean personal workspace started");
                },
              })
            }
          >
            <Sparkles aria-hidden /> Start clean personal workspace
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setPending({
                title: "Reload demonstration data?",
                body: "This replaces all TA data in this browser with synthetic demo data. Any personal entries are lost unless you exported a backup.",
                confirm: "Load demo data",
                run: () => {
                  taStore.reset(demoState());
                  logAudit("data", "Demo data reloaded");
                },
              })
            }
          >
            <RotateCcw aria-hidden /> Load demo data
          </Button>
        </CardFooter>
      </Card>

      <AllocationForm key={JSON.stringify(state.settings)} saved={saved} onSaved={setSaved} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Light, dark or follow the system setting.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <DatabaseBackup className="size-4" aria-hidden /> Backup and restore
          </CardTitle>
          <CardDescription>
            Export a JSON file containing your TA workspace, student progress and professor-demo data. Imports are validated before anything
            is replaced. Store backups securely; never commit them to a repository.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => exportBackup(state.mode)}>
              <Download aria-hidden /> Export backup
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload aria-hidden /> Import backup…
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Backup file"
              tabIndex={-1}
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </div>
          {importError && (
            <Notice tone="warning" title="Import rejected">
              {importError}
            </Notice>
          )}
          {importReady && (
            <Notice title="Backup is valid">
              Exported {new Date(importReady.exportedAt).toLocaleString()} · {importReady.ta.mode} workspace · {importReady.ta.tasks.length} tasks ·{" "}
              {importReady.ta.sessions.length} sessions.
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    setPending({
                      title: "Replace local data with this backup?",
                      body: "Current TA data (and student/professor-demo data, if present in the file) in this browser will be overwritten.",
                      confirm: "Replace data",
                      run: () => {
                        taStore.reset(importReady.ta);
                        if (importReady.student) studentStore.reset(importReady.student);
                        if (importReady.professorDemo) professorStore.reset(importReady.professorDemo);
                        if (importReady.readiness) readinessStore.reset(importReady.readiness);
                        logAudit("data", "Backup imported", importReady.exportedAt);
                        setImportReady(null);
                      },
                    })
                  }
                >
                  Restore
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setImportReady(null)}>
                  Discard
                </Button>
              </div>
            </Notice>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reset other demo areas</CardTitle>
          <CardDescription>These affect only this browser.</CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              setPending({
                title: "Reset student progress?",
                body: "Quiz answers, lab runs and milestones in this browser are cleared.",
                confirm: "Reset",
                run: () => {
                  studentStore.reset();
                  logAudit("data", "Student progress reset");
                },
              })
            }
          >
            Reset student progress
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setPending({
                title: "Reset professor demo?",
                body: "Demo approvals, responsibility matrix edits and rubrics return to their seeded state.",
                confirm: "Reset",
                run: () => {
                  professorStore.reset();
                  logAudit("data", "Professor demo reset");
                },
              })
            }
          >
            Reset professor demo
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
