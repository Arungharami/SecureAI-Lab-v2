# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/).

## [Unreleased]: 1.0.0 release candidate

### Added
- Release preparation: Spring 2027 readiness center at `/ta/readiness`, an interactive browser-local tracker. Ten requirements start Pending; Confirmed requires an evidence reference. It tracks priority, follow-up dates, blockers and notes, shows completion, is included in backup and restore, and records status changes in the local audit log. Also: three clean/warm unit runs in CI, remote-origin Playwright support, Node 24 pinning (`engines`, `.nvmrc`, CI, Vercel), preview deployment configuration and production guards, and release, handoff and professor demonstration documentation.

### Fixed
- Workspace header overflowing on phones (search button could not shrink, pushing the theme toggle off-screen). Mobile overflow tests now cover six pages.
- Unit tests failing in every suite on Windows when started from a lower-case drive letter (`c:\`). Vitest now launches through `scripts/vitest.mjs`, which normalizes the path.
- Foundation: Next.js 16 App Router with Cache Components, TypeScript strict, Tailwind 4, shadcn/ui design system (light and dark), command palette, keyboard shortcuts, collapsible sidebar, security headers.
- TA operating system: command center, today view, task workflow with review evidence and weekly recurrence, 10-hour tracker (timer, manual entries, corrections with history, overlap/duplicate detection, 80/90/100% warnings, CSV export), weekly report with mandatory human review, lab preparation, office hours, grading support (synthetic queue), student support, calendar, onboarding checklist, semester review.
- Professor demonstration: approval lifecycle with history, delegation, planning with decision register and responsibility matrix, rubric builder.
- Student learning: 16-module proposed roadmap, undergraduate/graduate pathways, practice quizzes, progress and milestones.
- Labs: 01 Secure Coding, 02 Prompt Injection Defense, 04 AI Agent Security (deterministic, browser-only). Labs 03 and 05–10 listed as planned.
- AI assistants: Professor Copilot, TA Copilot and Socratic tutor with offline simulated mode, retrieval citations and layered guardrails; optional live mode via AI Gateway.
- Research center: verified reference library with BibTeX export, experiment template, knowledge-base retrieval demo.
- Analytics, settings (allocation, timezone, backup/restore, resets), operating modes, permission matrix, local audit log.
- Public pages: landing, about, demo guide, course overview, proposed roadmap, resources, documentation, security, privacy; 404 and error boundaries.
- Tests: Vitest unit suites; Playwright route, flow, security-boundary, accessibility (axe, light and dark) and mobile tests.
- Documentation and governance set; GitHub Actions CI.

### Not yet available
- Private TA Workspace and Academic Pilot (blocked; see ROADMAP).
