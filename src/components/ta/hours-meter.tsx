import { cn } from "cn";
import { warningMessage, type PeriodSummary } from "@/lib/ta/hours";
import { formatMinutes, minutesToHours } from "@/lib/time";

const TONE: Record<PeriodSummary["warning"], string> = {
  none: "bg-brand",
  "80": "bg-warning",
  "90": "bg-warning",
  "100": "bg-destructive",
  over: "bg-destructive",
};

/** Weekly allocation meter with 80 / 90 / 100% markers. Excess is shown, never clipped away. */
export function HoursMeter({ summary, compact = false }: { summary: PeriodSummary; compact?: boolean }) {
  const pct = Math.round(summary.ratio * 100);
  const width = Math.min(100, pct);
  const message = warningMessage(summary.warning);
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm">
          <span className="text-2xl font-semibold tabular-nums">{minutesToHours(summary.taMinutes)}</span>
          <span className="text-muted-foreground"> / {minutesToHours(summary.allocationMinutes)} h</span>
        </p>
        <p className={cn("text-sm tabular-nums", summary.warning === "none" ? "text-muted-foreground" : "font-medium text-warning", summary.ratio >= 1 && "text-destructive")}>
          {pct}%
        </p>
      </div>
      <div
        role="meter"
        aria-label="Weekly TA hours used"
        aria-valuemin={0}
        aria-valuemax={summary.allocationMinutes}
        aria-valuenow={summary.taMinutes}
        aria-valuetext={`${formatMinutes(summary.taMinutes)} of ${formatMinutes(summary.allocationMinutes)} (${pct}%)`}
        className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className={cn("h-full rounded-full transition-[width]", TONE[summary.warning])} style={{ width: `${width}%` }} />
        {[80, 90].map((m) => (
          <span key={m} className="absolute top-0 h-full w-px bg-foreground/30" style={{ left: `${m}%` }} aria-hidden />
        ))}
      </div>
      {!compact && (
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Remaining: {formatMinutes(summary.remainingMinutes)}</span>
          {summary.excessMinutes > 0 && <span className="font-medium text-destructive">Excess flagged for review: {formatMinutes(summary.excessMinutes)}</span>}
          {summary.developmentMinutes > 0 && <span>Prototype development (not TA): {formatMinutes(summary.developmentMinutes)}</span>}
        </div>
      )}
      {message && (
        <p role="status" className={cn("text-xs font-medium", summary.ratio >= 1 ? "text-destructive" : "text-warning")}>
          {message}
        </p>
      )}
    </div>
  );
}
