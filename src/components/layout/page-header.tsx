import { routeByHref } from "@/content/routes";
import { StatusBadge } from "./status-badge";

export function PageHeader({
  href,
  title,
  description,
  actions,
  children,
}: {
  /** Route href; title, description and status default to the route registry. */
  href?: string;
  title?: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const route = href ? routeByHref(href) : undefined;
  return (
    <div className="mb-6 flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{title ?? route?.title}</h1>
          {route && <StatusBadge status={route.status} />}
        </div>
        {(description ?? route?.description) && (
          <p className="max-w-3xl text-sm text-muted-foreground text-pretty">{description ?? route?.description}</p>
        )}
        {children}
      </div>
      {actions && <div className="no-print flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
