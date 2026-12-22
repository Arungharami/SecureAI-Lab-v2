import { COURSE } from "@/content/course-identity";

export function CourseTeam() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {[{ label: "Course instructor", ...COURSE.instructor, initials: "IC" }, { label: "Teaching Assistant · Research & Development", ...COURSE.assistant, initials: "AG" }].map((person) => (
        <div key={person.name} className="flex min-w-0 items-start gap-4 rounded-xl border bg-card p-4 text-card-foreground">
          <div aria-hidden className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent text-lg font-semibold text-accent-foreground">{person.initials}</div>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{person.label}</p>
            <a className="font-semibold text-brand underline underline-offset-4" href={person.url}>{person.name}</a>
            <p className="text-sm text-muted-foreground">{person.role}</p>
            {person.name === COURSE.assistant.name && <p className="text-xs text-muted-foreground">{COURSE.weeklyHours} hours/week TA allocation</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
