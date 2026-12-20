"use client";

import { useMemo, useState } from "react";
import { CalendarClock, CircleCheck, ClipboardCheck, OctagonX } from "lucide-react";
import { StatCard } from "@/components/common/stat-card";
import { LoadingState, Notice } from "@/components/common/states";
import { ToneBadge, type Tone } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { logAudit } from "@/lib/audit/store";
import { localDateKey } from "@/lib/time";
import { useNow } from "@/lib/use-now";
import {
  defaultReadinessState,
  normalizeReadiness,
  READINESS_PRIORITIES,
  READINESS_STATUSES,
  readinessPrioritySchema,
  readinessStatusSchema,
  requirementFor,
  STATUS_LABEL,
  summarizeReadiness,
  updateReadinessItem,
  type ItemPatch,
  type ReadinessItem,
  type ReadinessStatus,
} from "@/lib/ta/readiness";
import { readinessStore, useReadinessState } from "@/lib/ta/readiness-store";

const STATUS_TONE: Record<ReadinessStatus, Tone> = { pending: "warning", requested: "info", blocked: "danger", confirmed: "success" };

/** Interactive, browser-local Spring 2027 readiness tracker. */
export function ReadinessView() {
  const [raw, set] = useReadinessState();
  const now = useNow();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const state = useMemo(() => (raw ? normalizeReadiness(raw) : null), [raw]);
  const today = now ? localDateKey(new Date(now)) : null;
  const summary = useMemo(() => (state ? summarizeReadiness(state, today) : null), [state, today]);

  if (!state || !summary) return <LoadingState label="Loading readiness tracker…" />;

  const loadError = readinessStore.error();
  const outstanding = state.items.filter((i) => i.status !== "confirmed");
  const confirmed = state.items.filter((i) => i.status === "confirmed");

  function update(id: string, patch: ItemPatch) {
    const result = updateReadinessItem(normalizeReadiness(readinessStore.get() ?? defaultReadinessState()), id, patch, new Date());
    if (!result.ok) {
      setErrors((e) => ({ ...e, [id]: result.error }));
      return;
    }
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== id)));
    set(result.state);
    if (patch.status) logAudit("ta", "Readiness status changed", `${requirementFor(id)?.title ?? id}: ${STATUS_LABEL[patch.status]}`);
  }

  return (
    <div className="space-y-6">
      {loadError && (
        <Notice tone="warning" title="Tracker data was reset">
          {loadError}
        </Notice>
      )}
      <Notice title="Personal tracker, not an approval record">
        Entries are stored only in this browser. Marking an item Confirmed records what you were told and where; it does not grant or
        prove academic approval. Note the source and date only. Do not paste private messages, employment documents or student information.
      </Notice>

      <section aria-label="Readiness summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Completion"
          icon={ClipboardCheck}
          tone="brand"
          value={`${summary.completion}%`}
          hint={<Progress value={summary.completion} aria-label={`${summary.completion}% of requirements confirmed`} className="mt-2" />}
        />
        <StatCard label="Confirmed" icon={CircleCheck} tone="success" value={`${summary.confirmed} / ${summary.total}`} hint={`${summary.requested} requested · ${summary.pending} pending`} />
        <StatCard label="Blocked" icon={OctagonX} tone={summary.blockers.length ? "danger" : "default"} value={summary.blockers.length} hint="Items with a recorded blocker" />
        <StatCard
          label="Follow-ups due"
          icon={CalendarClock}
          tone={summary.followUpsDue.length ? "warning" : "default"}
          value={summary.followUpsDue.length}
          hint={today ? `On or before ${today}` : "Checking date…"}
        />
      </section>

      {(summary.blockers.length > 0 || summary.followUpsDue.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Needs attention</CardTitle>
            <CardDescription>Highest priority first.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <AttentionList title="Outstanding blockers" items={summary.blockers} detail={(i) => i.blocker || "Marked blocked; no blocker described."} />
            <AttentionList title="Follow-ups due" items={summary.followUpsDue} detail={(i) => `Follow up by ${i.followUp}`} />
          </CardContent>
        </Card>
      )}

      <section aria-labelledby="outstanding-heading" className="space-y-3">
        <h2 id="outstanding-heading" className="text-lg font-semibold tracking-tight">
          Outstanding <span className="text-muted-foreground">({outstanding.length})</span>
        </h2>
        {outstanding.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every requirement has a recorded confirmation.</p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {outstanding.map((item) => (
              <ReadinessCard key={item.id} item={item} today={today} error={errors[item.id]} onChange={(p) => update(item.id, p)} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="confirmed-heading" className="space-y-3">
        <h2 id="confirmed-heading" className="text-lg font-semibold tracking-tight">
          Confirmed, with evidence <span className="text-muted-foreground">({confirmed.length})</span>
        </h2>
        {confirmed.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing is confirmed yet. Items stay here only with an evidence reference.</p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {confirmed.map((item) => (
              <ReadinessCard key={item.id} item={item} today={today} error={errors[item.id]} onChange={(p) => update(item.id, p)} />
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2 border-t pt-4">
        {confirmReset ? (
          <>
            <span className="text-sm text-muted-foreground">Return every item to Pending and clear notes?</span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                readinessStore.reset();
                setErrors({});
                setConfirmReset(false);
                logAudit("ta", "Readiness tracker reset");
              }}
            >
              Confirm reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
            Reset tracker
          </Button>
        )}
      </div>
    </div>
  );
}

function AttentionList({ title, items, detail }: { title: string; items: ReadinessItem[]; detail: (i: ReadinessItem) => string }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">None.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex items-start justify-between gap-3">
              <span>
                <span className="font-medium">{requirementFor(i.id)?.title ?? i.id}</span>
                <span className="block text-muted-foreground">{detail(i)}</span>
              </span>
              <ToneBadge tone={i.priority === "high" ? "danger" : i.priority === "medium" ? "warning" : "neutral"}>{i.priority}</ToneBadge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReadinessCard({
  item,
  today,
  error,
  onChange,
}: {
  item: ReadinessItem;
  today: string | null;
  error?: string;
  onChange: (patch: ItemPatch) => void;
}) {
  const req = requirementFor(item.id);
  const id = (field: string) => `rd-${item.id}-${field}`;
  const overdue = item.status !== "confirmed" && today !== null && item.followUp !== null && item.followUp <= today;
  return (
    <li>
      <Card className="h-full gap-3">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="text-base leading-snug">{req?.title ?? item.id}</CardTitle>
            <ToneBadge tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</ToneBadge>
          </div>
          <CardDescription>
            Confirmed by: {req?.source}. Evidence: {req?.evidenceNeeded}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor={id("status")}>Status</Label>
              <NativeSelect id={id("status")} value={item.status} onChange={(e) => onChange({ status: readinessStatusSchema.parse(e.target.value) })}>
                {READINESS_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={id("priority")}>Priority</Label>
              <NativeSelect id={id("priority")} value={item.priority} onChange={(e) => onChange({ priority: readinessPrioritySchema.parse(e.target.value) })}>
                {READINESS_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={id("follow")}>Follow up by</Label>
              <Input
                id={id("follow")}
                type="date"
                className="h-8"
                value={item.followUp ?? ""}
                aria-describedby={overdue ? id("overdue") : undefined}
                onChange={(e) => onChange({ followUp: e.target.value || null })}
              />
              {overdue && (
                <p id={id("overdue")} className="text-xs text-warning">
                  Follow-up due
                </p>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={id("evidence")}>Evidence reference {item.status === "confirmed" && <span className="text-muted-foreground">(required)</span>}</Label>
            <Input
              id={id("evidence")}
              className="h-8"
              placeholder="Source and date, e.g. meeting with professor on 2027-01-06"
              maxLength={300}
              value={item.evidence}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? id("error") : undefined}
              onChange={(e) => onChange({ evidence: e.target.value })}
            />
            {error && (
              <p id={id("error")} role="alert" className="text-xs text-destructive">
                {error} Add a source first, or change the status.
              </p>
            )}
          </div>
          <details className="group rounded-md border px-3 py-2 text-sm [&[open]]:pb-3">
            <summary className="cursor-pointer select-none font-medium text-muted-foreground group-open:mb-3">
              Notes and blocker{(item.notes || item.blocker) && " ·  has entries"}
            </summary>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor={id("blocker")}>Blocker</Label>
                <Input id={id("blocker")} className="h-8" maxLength={300} placeholder="What is preventing progress?" value={item.blocker} onChange={(e) => onChange({ blocker: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={id("notes")}>Notes</Label>
                <Textarea id={id("notes")} maxLength={1000} placeholder="Preparation notes (no private or student information)" value={item.notes} onChange={(e) => onChange({ notes: e.target.value })} />
              </div>
            </div>
          </details>
        </CardContent>
      </Card>
    </li>
  );
}
