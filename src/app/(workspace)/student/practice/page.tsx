import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { PracticeView } from "@/components/student/student-views";
import { MODULES } from "@/content/curriculum";

export const metadata: Metadata = { title: "Practice quizzes" };

async function Practice({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).module;
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  const initial = MODULES.some((m) => m.number === n) ? n : null;
  return <PracticeView key={initial ?? "all"} initialModule={initial} />;
}

export default function Page(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <PageHeader href="/student/practice" />
      <Suspense fallback={<LoadingState label="Loading questions…" />}>
        <Practice searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
