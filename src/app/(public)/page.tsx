import { ArrowRight, Bot, CodeXml, FileText, FlaskConical, GraduationCap, Lock, ShieldCheck, ShieldExclamationPoint, Sparkles, Timer, Users } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { StatusBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/content/routes";

const ENVIRONMENTS = [
  { icon: Timer, title: "Teaching Assistant OS", href: "/ta", text: "Tasks, a 10-hour weekly tracker with timer and corrections, lab readiness and reviewed weekly reports.", status: "functional" as const },
  { icon: GraduationCap, title: "Professor OS", href: "/professor", text: "Delegation, approval lifecycle, responsibility matrix and rubric builder, clearly marked as a demonstration.", status: "demo" as const },
  { icon: Users, title: "Student Learning OS", href: "/student", text: "A 16-module proposed roadmap, pathways, practice quizzes and milestone tracking.", status: "demo" as const },
  { icon: FlaskConical, title: "Security Laboratory", href: "/labs", text: "Deterministic, browser-only labs for secure coding, prompt injection and agent permissions.", status: "functional" as const },
  { icon: Sparkles, title: "AI Assistants", href: "/student/tutor", text: "Professor Copilot, TA Copilot and a Socratic tutor with guardrails, citations and an offline mode.", status: "demo" as const },
  { icon: ShieldCheck, title: "Governance & QA", href: "/security", text: "Threat model, approval register, privacy boundaries and automated tests.", status: "functional" as const },
];

const LABS = [
  { icon: CodeXml, title: "Secure Coding", href: "/labs/secure-coding", text: "SQL injection, XSS, path traversal and validation: unsafe versus improved, with test results." },
  { icon: ShieldExclamationPoint, title: "Prompt Injection Defense", href: "/labs/prompt-injection", text: "Toggle five layered defenses and measure attack success across six synthetic scenarios." },
  { icon: Bot, title: "AI Agent Security", href: "/labs/agent-security", text: "Tool permissions, approvals and audit trails, from overprivileged to least privilege." },
];

export default function Home() {
  const counts = {
    functional: ROUTES.filter((r) => r.status === "functional").length,
    demo: ROUTES.filter((r) => r.status === "demo").length,
    planned: ROUTES.filter((r) => r.status === "planned").length,
  };
  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden />
              Independent course-support prototype · CAI 4742 / COT 5930
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Learn. Engineer. <span className="text-brand">Defend.</span> Innovate.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              SecureAI Lab supports a course on security engineering with generative AI: a working command center for the teaching
              assistant, a proposed curriculum for students, and safe, deterministic security laboratories that run entirely in your browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/ta">
                  Open the TA command center <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/labs">Explore the labs</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/demo">Guided demo</Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Not an official Florida Atlantic University platform. Canvas remains authoritative for course materials, submissions and grades. All demo data is synthetic.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b pb-4">
              <LogoMark className="size-10" />
              <div>
                <p className="font-semibold">Release v1.0.0 status</p>
                <p className="text-xs text-muted-foreground">Counted from the route registry, not estimated</p>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-3 py-4 text-center">
              <div>
                <dt className="text-xs text-muted-foreground">Functional</dt>
                <dd className="text-2xl font-semibold tabular-nums text-success">{counts.functional}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Demo data</dt>
                <dd className="text-2xl font-semibold tabular-nums text-info">{counts.demo}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Planned</dt>
                <dd className="text-2xl font-semibold tabular-nums text-warning">{counts.planned}</dd>
              </div>
            </dl>
            <ul className="space-y-2 border-t pt-4 text-sm">
              <li className="flex items-center gap-2">
                <Lock className="size-4 text-brand" aria-hidden /> TA data stays in your browser
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand" aria-hidden /> No student records collected
              </li>
              <li className="flex items-center gap-2">
                <FileText className="size-4 text-brand" aria-hidden /> Nothing is sent or published automatically
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="envs">
        <div className="mb-8 max-w-2xl">
          <h2 id="envs" className="text-2xl font-semibold tracking-tight">
            One workspace, clear responsibilities
          </h2>
          <p className="mt-2 text-muted-foreground">
            The professor holds academic authority, the TA works within assigned duties, and students own their learning. Each environment reflects that.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENVIRONMENTS.map((e) => (
            <li key={e.title}>
              <Link href={e.href} className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-brand/50">
                <div className="mb-3 flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <e.icon className="size-4" aria-hidden />
                  </span>
                  <StatusBadge status={e.status} />
                </div>
                <h3 className="font-medium">{e.title}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{e.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
                  Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-muted/40" aria-labelledby="labs">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="labs" className="text-2xl font-semibold tracking-tight">
                Three working laboratories
              </h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Every lab is a deterministic simulation with synthetic inputs. Nothing is executed, scanned or sent anywhere.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/labs">All ten labs</Link>
            </Button>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {LABS.map((l) => (
              <li key={l.title}>
                <Link href={l.href} className="flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-brand/50">
                  <l.icon className="mb-3 size-5 text-brand" aria-hidden />
                  <h3 className="font-medium">{l.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{l.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="principles">
        <h2 id="principles" className="mb-8 text-2xl font-semibold tracking-tight">
          Built on explicit boundaries
        </h2>
        <dl className="grid gap-6 md:grid-cols-3">
          {[
            ["Proposals, not policy", "The 16-module roadmap, pathways and responsibility matrix are labeled Pending Professor Approval. No official dates, grading rules or textbooks are invented."],
            ["Humans decide", "The app never grades students, never writes to Canvas and never sends reports or email. Weekly reports require explicit TA review before export."],
            ["Honest status", "Every page shows whether it is functional, demo-only or planned. Planned features say so instead of pretending to work."],
          ].map(([t, d]) => (
            <div key={t} className="border-l-2 border-brand pl-4">
              <dt className="font-medium">{t}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
