import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type RouteStatus } from "@/content/routes";
import { cn } from "cn";

const STYLES: Record<RouteStatus, string> = {
  functional: "border-success/40 bg-success/10 text-success",
  demo: "border-info/40 bg-info/10 text-info",
  planned: "border-warning/50 bg-warning/10 text-warning",
};

export function StatusBadge({ status, className }: { status: RouteStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "brand";

const TONES: Record<Tone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  success: "border-success/40 bg-success/10 text-success",
  warning: "border-warning/50 bg-warning/10 text-warning",
  danger: "border-destructive/40 bg-destructive/10 text-destructive",
  info: "border-info/40 bg-info/10 text-info",
  brand: "border-brand/40 bg-brand/10 text-brand",
};

export function ToneBadge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <Badge variant="outline" className={cn("font-medium", TONES[tone], className)}>
      {children}
    </Badge>
  );
}
