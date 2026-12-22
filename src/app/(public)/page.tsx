import { ArrowRight, Bot, CodeXml, FlaskConical, GraduationCap, ShieldCheck, ShieldExclamationPoint, Timer, Users, BookOpen, Microscope } from "lucide-react";
import Link from "next/link";
import { CourseTeam } from "@/components/common/course-team";
import { Button } from "@/components/ui/button";
import { COURSE } from "@/content/course-identity";
import { MODULES } from "@/content/curriculum";

const ROLES = [
  { icon: GraduationCap, title: "Professor", href: "/professor", text: "Plan lessons, delegate tasks, review proposals and design assessments.", action: "Open faculty workspace" },
  { icon: Timer, title: "Teaching Assistant", href: "/ta", text: "Prioritize responsibilities, manage the 10-hour allocation and prepare weekly reports.", action: "Open TA command center" },
  { icon: Users, title: "Student", href: "/student", text: "Learn at your own pace with a proposed curriculum, active recall, practice and labs.", action: "Open learning dashboard" },
];

const LABS = [
  { icon: CodeXml, title: "Secure Coding", href: "/labs/secure-coding", text: "Compare unsafe and improved implementations with deterministic tests." },
  { icon: ShieldExclamationPoint, title: "Prompt Injection Defense", href: "/labs/prompt-injection", text: "Evaluate layered defenses across synthetic scenarios." },
  { icon: Bot, title: "AI Agent Security", href: "/labs/agent-security", text: "Explore least privilege, approvals and tool boundaries." },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-[#003366] bg-[#003366] text-white">
        <div className="mx-auto grid max-w-6xl gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="min-w-0 space-y-5">
            <p className="text-sm font-medium text-[#d9ecff]">{COURSE.university} · {COURSE.semester}</p>
            <div className="h-1 w-14 rounded bg-[#cc0000]" aria-hidden />
            <p className="text-base font-semibold tracking-wide text-[#d9ecff]">{COURSE.codes}</p>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">{COURSE.title}</h1>
            <p className="max-w-xl text-base leading-relaxed text-[#d9ecff] sm:text-lg">SecureAI Lab brings responsible generative AI, security engineering and hands-on education together in one independent course-support environment.</p>
            <p className="text-sm leading-relaxed text-[#d9ecff]">{COURSE.college}<br />{COURSE.department}</p>
            <div className="flex flex-wrap gap-3">
              <Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#003366] transition-colors hover:bg-[#d9ecff] focus-visible:outline-white" href="/student">Start learning <ArrowRight className="size-4" aria-hidden /></Link>
              <a className="inline-flex min-h-11 items-center rounded-lg border border-white px-4 py-2.5 text-sm font-medium text-white underline underline-offset-4 hover:bg-white/10 focus-visible:outline-white" href={COURSE.canvas}>Official Canvas</a>
            </div>
          </div>
          <div className="space-y-3">
            <CourseTeam />
            <p className="text-xs leading-relaxed text-[#d9ecff]">{COURSE.disclaimer}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14" aria-labelledby="workspaces">
        <h2 id="workspaces" className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose your workspace</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Distinct responsibilities, shared learning objectives. Faculty decisions remain with the instructor.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {ROLES.map((role) => (
            <Link key={role.href} href={role.href} className="group flex flex-col rounded-xl border border-t-4 border-t-brand bg-card p-5 shadow-sm transition-colors hover:border-brand">
              <role.icon className="mb-4 size-6 text-brand" aria-hidden />
              <h3 className="text-lg font-semibold">{role.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{role.text}</p>
              <span className="mt-5 flex items-center gap-2 text-sm font-semibold text-brand">{role.action} <ArrowRight className="size-4" aria-hidden /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y bg-muted/40" aria-labelledby="labs">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 id="labs" className="text-2xl font-semibold tracking-tight">Interactive security laboratories</h2><p className="mt-2 text-muted-foreground">Three working simulations. All inputs are synthetic and browser-only.</p></div>
            <Button asChild variant="outline"><Link href="/labs"><FlaskConical aria-hidden /> All ten labs</Link></Button>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {LABS.map((lab) => (
              <Link key={lab.href} href={lab.href} className="group rounded-xl border bg-card p-5 transition-colors hover:border-brand">
                <div className="mb-4 flex items-center justify-between rounded-lg bg-accent p-4 text-accent-foreground"><lab.icon className="size-7" aria-hidden /><ArrowRight className="size-4" aria-hidden /></div>
                <h3 className="font-semibold">{lab.title}</h3><p className="mt-2 text-sm text-muted-foreground">{lab.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2" aria-label="Curriculum and research">
        <article className="rounded-xl border bg-card p-6">
          <BookOpen className="mb-4 size-6 text-brand" aria-hidden />
          <h2 className="text-xl font-semibold">{MODULES.length}-module learning journey</h2>
          <p className="mt-2 text-sm text-muted-foreground">Proposed, pending professor approval. Undergraduate foundations and graduate research extensions.</p>
          <ol className="my-5 space-y-2 text-sm">{[MODULES[0], MODULES[3], MODULES[8], MODULES[14]].map((m) => <li key={m.slug} className="flex items-start gap-3"><span className="min-w-7 font-mono text-xs text-brand">{String(m.number).padStart(2,"0")}</span><span>{m.title}</span></li>)}</ol>
          <Link href="/student/modules" className="font-medium text-brand underline underline-offset-4">Explore the modules</Link>
        </article>
        <article className="rounded-xl border bg-card p-6">
          <Microscope className="mb-4 size-6 text-brand" aria-hidden />
          <h2 className="text-xl font-semibold">Research & educational innovation</h2>
          <p className="mt-2 text-sm text-muted-foreground">Explore security literature, reproducible experiments and evidence-based evaluation.</p>
          <ul className="my-5 space-y-2 text-sm"><li>OWASP, NIST and MITRE reference library</li><li>Experiment design and reproducibility</li><li>Responsible AI and capstone planning</li><li>Evidence, limitations and research ethics</li></ul>
          <Link href="/research" className="font-medium text-brand underline underline-offset-4">Open research center</Link>
        </article>
      </section>
      <section className="border-t bg-muted/40" aria-labelledby="governance">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-3xl"><h2 id="governance" className="flex items-center gap-2 text-lg font-semibold"><ShieldCheck className="size-5 text-brand" aria-hidden /> Academic integrity, privacy & governance</h2><p className="mt-2 text-sm text-muted-foreground">No student records are collected. No grades, reports or approvals are sent automatically. Private workspaces remain disabled.</p></div>
          <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link href="/security">Security</Link></Button><Button asChild variant="outline"><Link href="/privacy">Privacy</Link></Button></div>
        </div>
      </section>
    </>
  );
}
