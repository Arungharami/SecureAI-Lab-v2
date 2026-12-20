# SecureAI Lab

**Learn. Engineer. Defend. Innovate.**

An independent course-support prototype for **CAI 4742 / COT 5930: Security Engineering with Generative AI** (Florida Atlantic University, Spring 2027). It provides three things:

- a teaching-assistant operating system,
- browser-only security laboratories,
- a curated research library.

> **Not an official FAU platform.** This prototype was developed independently and has not been approved by the university's academic or institutional authorities. Canvas remains the authoritative platform for official course materials, assignments, submissions and grades. The professor workspace is a demonstration, not the instructor's decisions. Proposed curriculum is **pending professor approval**.

## Status (v1.0.0 release candidate)

| Area | Status | Notes |
| --- | --- | --- |
| TA operating system | Functional | Tasks, 10-hour tracker (timer, manual entries, corrections, conflict detection), weekly reports with mandatory review, lab readiness, office hours, calendar, onboarding, semester review |
| Security labs 01, 02, 04 | Functional | Secure Coding, Prompt Injection Defense, AI Agent Security. Deterministic and browser-only |
| Labs 03, 05–10 | Planned | Labelled pages with scope |
| Professor workspace | Demo | Approval lifecycle, delegation, responsibility matrix, rubric builder |
| Student learning | Demo | 16-module **proposed** roadmap, practice quizzes, progress, milestones |
| AI assistants | Demo | Offline simulated mode with guardrails and citations; live mode is optional and needs a gateway key |
| Research and analytics | Functional | Verified references with BibTeX export, experiment template, analytics |
| Private TA Workspace | **Blocked** | Needs an identity provider and a database with RLS. Server API denies all requests |
| Authorized Academic Pilot | **Blocked** | Needs institutional approval and research-ethics review |

The authoritative list of what works is the route registry in [src/content/routes.ts](src/content/routes.ts). Every page shows a Functional, Demo or Planned badge generated from it.

## Quick start

Use Node.js 24 (pinned for CI and Vercel; `.nvmrc` is provided).

```bash
npm ci
npm run dev            # http://localhost:3000
```

No environment variables are needed: the app runs in Public Demo mode with synthetic data and simulated AI. See [.env.example](.env.example) for optional settings.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript (strict) |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end, accessibility and security tests (Playwright; run `npm run build` first) |
| `npm run check` | Type check, lint and unit tests |

## Where data lives

All TA, student and professor-demo data is stored **in the visitor's browser** (`localStorage`). It is validated on every read and write and can be exported or imported as JSON from **Settings**. The server stores no user data. Do not enter student names, IDs, grades or private correspondence. See [PRIVACY.md](PRIVACY.md).

## Documentation

- Release review: [v1.0.0](docs/RELEASE-v1.0.0.md), [production checklist](docs/PRODUCTION-READINESS.md), [Vercel evidence](docs/VERCEL-DEPLOYMENT-REPORT.md), [known limitations](docs/KNOWN-LIMITATIONS.md).
- Handoff for the next session: [docs/SESSION-HANDOFF.md](docs/SESSION-HANDOFF.md).
- Demonstration: [professor guide](docs/PROFESSOR-DEMO-GUIDE.md) and [Spring 2027 readiness](docs/SPRING-2027-TA-READINESS.md); dashboard at `/ta/readiness`.

- [ARCHITECTURE.md](ARCHITECTURE.md): system design and data flow
- [SECURITY.md](SECURITY.md) and [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md): security model and STRIDE analysis
- [PRIVACY.md](PRIVACY.md): what is stored and never collected
- [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md)
- [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md)
- Handbooks: [TA](docs/TA-HANDBOOK.md), [Professor](docs/PROFESSOR-HANDBOOK.md), [Student](docs/STUDENT-HANDBOOK.md)
- Governance: [Course governance](docs/COURSE-GOVERNANCE.md), [Approval register](docs/APPROVAL-REGISTER.md), [AI policy](docs/AI-POLICY.md), [Laboratory safety](docs/LABORATORY-SAFETY.md)
- Engineering: [Decisions](docs/DECISIONS.md), [Testing](docs/TESTING.md), [Deployment](docs/DEPLOYMENT.md)

## Technology

Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui (Radix), Lucide, Recharts, Zod, the Vercel AI SDK (optional live mode), Vitest, Playwright and axe-core.

## People

- Course instructor: Dr. Ionut Cardei
- Teaching assistant and prototype developer: Arun Kumar Gharami

Development of this prototype is independent work. It is tracked separately from assigned TA hours unless the professor authorizes otherwise.
