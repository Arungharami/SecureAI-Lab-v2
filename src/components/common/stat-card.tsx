import { cn } from "cn";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tone?: "default" | "brand" | "warning" | "danger" | "success";
  className?: string;
}) {
  const toneClass = {
    default: "text-muted-foreground",
    brand: "text-brand",
    warning: "text-warning",
    danger: "text-destructive",
    success: "text-success",
  }[tone];
  return (
    <Card className={cn("gap-0 py-4", className)}>
      <CardContent className="px-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          {Icon && <Icon className={cn("size-4", toneClass)} aria-hidden />}
        </div>
        <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
        {hint && <p className={cn("mt-0.5 text-xs", tone === "default" ? "text-muted-foreground" : toneClass)}>{hint}</p>}
      </CardContent>
    </Card>
  );
}
