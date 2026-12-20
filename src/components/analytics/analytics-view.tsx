"use client";

import { ChartColumn, CircleCheck, Clock, ListChecks, Table2, TriangleExclamationPoint } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from "recharts";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTa } from "@/components/ta/workspace";
import { sessionsInWeek, summarize, weeklyTotals } from "@/lib/ta/hours";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "@/lib/ta/schema";
import { dueState } from "@/lib/ta/tasks";
import { addDaysToKey, formatMinutes, formatWeekRange, minutesToHours, weekKey } from "@/lib/time";

const WEEKS_SHOWN = 8;

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

/** Short "Nov 3" label for a Monday week key. */
function weekLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function ChartTooltip({ active, payload, label }: TooltipContentProps<TooltipValueType, string | number>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="mb-1 font-medium">{label}</p>
      <ul className="space-y-0.5">
        {payload.map((p) => (
          <li key={String(p.dataKey)} className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: p.color }} aria-hidden />
            <span className="text-muted-foreground">{p.name}</span>
            <span className="ml-auto pl-3 font-medium tabular-nums">{Number(p.value).toFixed(1)} h</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Legend with text in text colors; the swatch alone carries series identity. */
function ChartLegend({ items }: { items: { label: string; color: string; opacity?: number }[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-2 text-xs text-muted-foreground">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: i.color, opacity: i.opacity ?? 1 }} aria-hidden />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function ViewToggle({ table, onToggle }: { table: boolean; onToggle: () => void }) {
  return (
    <Button size="sm" variant="ghost" onClick={onToggle} aria-pressed={table}>
      {table ? <ChartColumn aria-hidden /> : <Table2 aria-hidden />} {table ? "Chart" : "Table"}
    </Button>
  );
}

export function AnalyticsView() {
  const { state } = useTa();
  const { settings, sessions, tasks } = state;
  const tz = settings.timeZone;
  const [weeklyTable, setWeeklyTable] = useState(false);
  const [categoryTable, setCategoryTable] = useState(false);

  const data = useMemo(() => {
    const now = new Date();
    const current = weekKey(now, tz);
    const totals = new Map(weeklyTotals(sessions, tz).map((w) => [w.week, w]));
    const weeks = Array.from({ length: WEEKS_SHOWN }, (_, i) => addDaysToKey(current, -7 * (WEEKS_SHOWN - 1 - i))).map((week) => {
      const t = totals.get(week);
      return {
        week,
        label: weekLabel(week),
        ta: minutesToHours(t?.taMinutes ?? 0),
        development: minutesToHours(t?.developmentMinutes ?? 0),
      };
    });
    const thisWeek = summarize(sessionsInWeek(sessions, current, tz), settings.allocation, settings.weeklyAllocationHours);
    const categories = thisWeek.byCategory.map((c) => ({
      label: c.label,
      planned: minutesToHours(c.plannedMinutes),
      actual: minutesToHours(c.actualMinutes),
    }));
    const logged = weeks.filter((w) => w.ta > 0);
    const avg = logged.length ? logged.reduce((a, w) => a + w.ta, 0) / logged.length : 0;
    const counts = Object.fromEntries(TASK_STATUSES.map((s) => [s, tasks.filter((t) => t.status === s).length])) as Record<
      (typeof TASK_STATUSES)[number],
      number
    >;
    const overdue = tasks.filter((t) => dueState(t, now, tz) === "overdue").length;
    return { current, weeks, thisWeek, categories, avg, loggedWeeks: logged.length, counts, overdue };
  }, [sessions, tasks, settings, tz]);

  const open = tasks.length - data.counts.completed;
  const completion = tasks.length ? Math.round((data.counts.completed / tasks.length) * 100) : 0;
  const allocation = settings.weeklyAllocationHours;

  return (
    <div className="space-y-6">
      <section aria-label="Headline figures" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="TA hours this week"
          value={formatMinutes(data.thisWeek.taMinutes)}
          hint={`of ${allocation} h allocation · ${Math.round(data.thisWeek.ratio * 100)}%`}
          icon={Clock}
          tone={data.thisWeek.warning === "over" || data.thisWeek.warning === "100" ? "warning" : "brand"}
        />
        <StatCard
          label={`Average (${data.loggedWeeks} logged wk)`}
          value={`${data.avg.toFixed(1)} h`}
          hint={`Across the last ${WEEKS_SHOWN} weeks, weeks with TA time only`}
          icon={ChartColumn}
        />
        <StatCard label="Open tasks" value={open} hint={`${data.counts["awaiting-review"]} awaiting review`} icon={ListChecks} />
        <StatCard
          label="Overdue"
          value={data.overdue}
          hint={data.overdue ? "Needs attention" : "Nothing overdue"}
          icon={data.overdue ? TriangleExclamationPoint : CircleCheck}
          tone={data.overdue ? "danger" : "success"}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Weekly hours</CardTitle>
          <CardDescription>
            TA hours against the {allocation} h weekly allocation. Independent development time is shown separately and never counts toward
            TA hours.
          </CardDescription>
          <CardAction>
            <ViewToggle table={weeklyTable} onToggle={() => setWeeklyTable((v) => !v)} />
          </CardAction>
        </CardHeader>
        <CardContent>
          {weeklyTable ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Week</TableHead>
                  <TableHead className="text-right">TA hours</TableHead>
                  <TableHead className="text-right">Development hours</TableHead>
                  <TableHead className="text-right">vs allocation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.weeks.map((w) => (
                  <TableRow key={w.week}>
                    <TableCell>{formatWeekRange(w.week)}</TableCell>
                    <TableCell className="text-right tabular-nums">{w.ta.toFixed(1)}</TableCell>
                    <TableCell className="text-right tabular-nums">{w.development.toFixed(1)}</TableCell>
                    <TableCell className="text-right tabular-nums">{allocation ? `${Math.round((w.ta / allocation) * 100)}%` : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="h-72" role="img" aria-label={`Bar chart of TA and development hours for the last ${WEEKS_SHOWN} weeks. Use the Table button for values.`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeks} barGap={2} barCategoryGap="25%" margin={{ top: 16, right: 12, bottom: 0, left: -12 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} unit=" h" />
                  <Tooltip content={ChartTooltip} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
                  <Legend content={() => <ChartLegend items={[{ label: "TA hours", color: "var(--viz-1)" }, { label: "Development (separate)", color: "var(--viz-2)" }]} />} />
                  <ReferenceLine
                    y={allocation}
                    stroke="var(--viz-ref)"
                    strokeDasharray="4 4"
                    label={{ value: `${allocation} h allocation`, position: "insideTopRight", fill: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <Bar dataKey="ta" name="TA hours" fill="var(--viz-1)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                  <Bar
                    dataKey="development"
                    name="Development (separate)"
                    fill="var(--viz-2)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">This week by category</CardTitle>
            <CardDescription>Actual TA time against your planned allocation for {formatWeekRange(data.current)}.</CardDescription>
            <CardAction>
              <ViewToggle table={categoryTable} onToggle={() => setCategoryTable((v) => !v)} />
            </CardAction>
          </CardHeader>
          <CardContent>
            {categoryTable ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Planned</TableHead>
                    <TableHead className="text-right">Actual</TableHead>
                    <TableHead className="text-right">Difference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.categories.map((c) => (
                    <TableRow key={c.label}>
                      <TableCell>{c.label}</TableCell>
                      <TableCell className="text-right tabular-nums">{c.planned.toFixed(1)} h</TableCell>
                      <TableCell className="text-right tabular-nums">{c.actual.toFixed(1)} h</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {c.actual - c.planned >= 0 ? "+" : "−"}
                        {Math.abs(c.actual - c.planned).toFixed(1)} h
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="h-72" role="img" aria-label="Horizontal bar chart of planned and actual hours per category this week. Use the Table button for values.">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categories} layout="vertical" barGap={2} barCategoryGap="22%" margin={{ top: 0, right: 12, bottom: 0, left: 8 }}>
                    <CartesianGrid horizontal={false} stroke="var(--border)" />
                    <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} unit=" h" allowDecimals={false} />
                    <YAxis type="category" dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} width={128} />
                    <Tooltip content={ChartTooltip} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
                    <Legend content={() => <ChartLegend items={[{ label: "Planned", color: "var(--viz-ref)", opacity: 0.45 }, { label: "Actual", color: "var(--viz-1)" }]} />} />
                    <Bar dataKey="planned" name="Planned" fill="var(--viz-ref)" fillOpacity={0.45} radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
                    <Bar dataKey="actual" name="Actual" fill="var(--viz-1)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Task pipeline</CardTitle>
            <CardDescription>
              {tasks.length} tasks · {completion}% completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {TASK_STATUSES.map((s) => {
                const n = data.counts[s];
                const pct = tasks.length ? (n / tasks.length) * 100 : 0;
                return (
                  <li key={s}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{TASK_STATUS_LABELS[s]}</span>
                      <span className="tabular-nums text-muted-foreground">{n}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted" aria-hidden>
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: "var(--viz-1)" }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Calculated in this browser from your local workspace ({state.mode === "demo" ? "synthetic demo data" : "personal data"}). Weeks start on
        Monday in {tz}. This is a personal planning aid, not an official timekeeping record.
      </p>
    </div>
  );
}
