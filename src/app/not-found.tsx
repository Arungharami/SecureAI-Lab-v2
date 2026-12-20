import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/layout/public-chrome";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main id="main" className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <Compass className="mb-4 size-10 text-brand" aria-hidden />
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page does not exist. Some features are planned and not yet available; the documentation lists what works today.
        </p>
        <div className="mt-6 flex gap-2">
          <Button asChild>
            <Link href="/">Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/documentation">Documentation</Link>
          </Button>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
