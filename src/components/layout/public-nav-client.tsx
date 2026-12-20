"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { usePalette } from "./command-palette";

const LINKS = [
  { href: "/course", label: "Course" },
  { href: "/course/roadmap", label: "Proposed roadmap" },
  { href: "/labs", label: "Labs" },
  { href: "/demo", label: "Demo guide" },
  { href: "/documentation", label: "Documentation" },
  { href: "/about", label: "About" },
  { href: "/security", label: "Security" },
  { href: "/privacy", label: "Privacy" },
  { href: "/ta", label: "Open workspace" },
];

export function PublicSearchButton() {
  const { openPalette } = usePalette();
  return (
    <Button variant="ghost" size="icon" onClick={openPalette} aria-label="Search (Ctrl+K)" aria-keyshortcuts="Control+K">
      <Search aria-hidden />
    </Button>
  );
}

export function PublicMobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu aria-hidden />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-72">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription className="sr-only">Site navigation</SheetDescription>
          </SheetHeader>
          <nav aria-label="Mobile" className="flex flex-col px-4">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-sm hover:bg-muted">
                {l.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
