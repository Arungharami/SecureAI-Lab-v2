import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PublicMobileNav, PublicSearchButton } from "./public-nav-client";
import { ThemeToggle } from "./theme";

export const PUBLIC_NAV = [
  { href: "/course", label: "Course" },
  { href: "/labs", label: "Labs" },
  { href: "/demo", label: "Demo" },
  { href: "/documentation", label: "Docs" },
  { href: "/about", label: "About" },
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="SecureAI Lab home" className="rounded-md">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {PUBLIC_NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <PublicSearchButton />
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/ta">
              Open workspace <ArrowRight aria-hidden />
            </Link>
          </Button>
          <PublicMobileNav />
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-md text-muted-foreground">
            An independently developed course-support prototype. It is not an official Florida Atlantic University
            platform and has not been approved by the university. Canvas remains the authoritative system for official
            course materials, assignments, submissions and grades.
          </p>
        </div>
        <div>
          <h2 className="mb-2 font-medium">Project</h2>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link className="hover:text-foreground" href="/about">About</Link></li>
            <li><Link className="hover:text-foreground" href="/documentation">Documentation</Link></li>
            <li><Link className="hover:text-foreground" href="/course/roadmap">Proposed roadmap</Link></li>
            <li><Link className="hover:text-foreground" href="/course/resources">Resources</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-medium">Trust</h2>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link className="hover:text-foreground" href="/security">Security</Link></li>
            <li><Link className="hover:text-foreground" href="/privacy">Privacy</Link></li>
            <li><Link className="hover:text-foreground" href="/admin">Operating modes</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground sm:px-6">
          SecureAI Lab v1.0.0 prototype · Learn. Engineer. Defend. Innovate. · All demonstration data is synthetic.
        </p>
      </div>
    </footer>
  );
}
