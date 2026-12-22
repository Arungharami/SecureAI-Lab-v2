import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { routeIcon } from "@/components/layout/icons";
import { LABS } from "@/content/labs";
import { routeByHref } from "@/content/routes";

export const metadata: Metadata = { title: "Laboratories" };

export default function Page() {
  return (
    <>
      <PageHeader href="/labs" description="Browser-based, deterministic security laboratories using synthetic data only. Three are fully functional; seven planned labs include interactive conceptual design reviews." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LABS.map((lab) => {
          const route = routeByHref(`/labs/${lab.slug}`)!;
          const Icon = routeIcon(route.icon);
          return (
            <li key={lab.slug}>
              <Link href={route.href} className="flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-brand/50">
                <div className="mb-3 flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <StatusBadge status={route.status} />
                </div>
                <p className="text-xs font-medium text-muted-foreground">Lab {String(lab.number).padStart(2, "0")} · Module {String(lab.module).padStart(2, "0")}</p>
                <h2 className="font-medium">{lab.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{lab.concept}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
