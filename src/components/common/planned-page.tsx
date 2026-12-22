import { LabDesignReview } from "@/components/learning/lab-design-review";
import { LAB_REVIEWS } from "@/content/lab-reviews";
import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { routeByHref } from "@/content/routes";

/**
 * Honest placeholder for routes that are not implemented yet.
 * States what is planned and links to what works today.
 */
export function PlannedPage({ href, plan, related = [] }: { href: string; plan: string[]; related?: { href: string; label: string }[] }) {
  const route = routeByHref(href);
  const labSlug = href.startsWith("/labs/") ? href.slice(6) : "";
  const review = LAB_REVIEWS[labSlug];
  return (
    <div>
      <PageHeader href={href} />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="size-4 text-warning" aria-hidden />
            Not implemented in v1.0.0
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            {route?.title ?? "This feature"} is planned. {review ? "The full simulation is not implemented; try the conceptual design review below." : "Nothing on this page is functional yet."} No data is collected here.
          </p>
          <div>
            <h2 className="mb-2 font-medium">Planned scope</h2>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {plan.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          {related.length > 0 && (
            <div>
              <h2 className="mb-2 font-medium">Available now</h2>
              <ul className="flex flex-wrap gap-2">
                {related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="inline-flex rounded-md border px-2.5 py-1 hover:bg-muted">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
      {review && <LabDesignReview slug={labSlug} />}
    </div>
  );
}
