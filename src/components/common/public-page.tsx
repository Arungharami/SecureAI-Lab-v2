import { cn } from "cn";
import { PageHeader } from "@/components/layout/page-header";

/** Container for public, read-only content pages. */
export function PublicPage({ href, children, wide = false }: { href: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("mx-auto px-4 py-10 sm:px-6", wide ? "max-w-6xl" : "max-w-4xl")}>
      <PageHeader href={href} />
      {children}
    </div>
  );
}

/** Long-form text section with an anchor. */
export function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3 py-5">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </section>
  );
}
