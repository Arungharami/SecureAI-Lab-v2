import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { LibraryView } from "@/components/research/research-views";
import { RESOURCES } from "@/content/research";

export const metadata: Metadata = { title: "Library" };

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Library({ searchParams }: { searchParams: SP }) {
  const raw = (await searchParams).ids;
  const list = (Array.isArray(raw) ? raw.join(",") : (raw ?? "")).split(",");
  const known = new Set(RESOURCES.map((r) => r.id));
  const ids = list.filter((id) => known.has(id)).slice(0, 50);
  return <LibraryView key={ids.join(",") || "all"} initialIds={ids} />;
}

export default function Page(props: { searchParams: SP }) {
  return (
    <>
      <PageHeader href="/research/library" />
      <Suspense fallback={<LoadingState label="Loading library…" />}>
        <Library searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
