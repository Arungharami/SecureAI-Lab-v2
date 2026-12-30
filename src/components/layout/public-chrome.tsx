import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PublicMobileNav, PublicSearchButton } from "./public-nav-client";
import { COURSE } from "@/content/course-identity";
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
    <header className="sticky top-0 z-30 border-b border-t-4 border-t-[#cc0000] bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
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
          <h2 className="text-base font-semibold leading-snug">{COURSE.codes} – {COURSE.title}</h2>
          <p className="text-muted-foreground"><strong className="font-semibold text-foreground">{COURSE.codes}</strong> | {COURSE.semester} | {COURSE.university}</p>
          <p className="break-words text-muted-foreground">Course instructor: <a className="text-brand underline underline-offset-4" href={COURSE.instructor.url}>professor-ionut-cardei.vercel.app</a></p>
          <p className="text-muted-foreground">Research and development: {COURSE.assistant.name} · <a className="text-brand underline underline-offset-4" href={COURSE.assistant.url}>arungharami.info</a></p>
        </div>
        <div>
          <h2 className="mb-2 font-medium">Project</h2>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><a className="underline underline-offset-4 hover:text-foreground" href={COURSE.canvas}>Official Canvas</a></li>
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
          SecureAI Lab is an independently developed supplementary educational platform. It is not an official Florida Atlantic University service. Canvas remains the official platform for assignments, grades and announcements. Any instructor-approved Spring 2027 syllabus, if issued, remains the final curriculum authority.
        </p>
      </div>
    </footer>
  );
}
