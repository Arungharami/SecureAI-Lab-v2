# Architecture

## Overview

SecureAI Lab is a single Next.js application deployed to Vercel. v1.0.0 has no database and no user accounts. All user state lives in the visitor's browser. The server renders pages and exposes three small endpoints. This keeps the public demonstration safe to share: there is no server-side store of personal data to leak, and nothing a visitor does affects anyone else.

```mermaid
flowchart LR
  subgraph Browser["Visitor's browser (trust: visitor only)"]
    UI["React client components"]
    LS[("localStorage<br/>TA, student, professor-demo,<br/>audit (Zod-validated)")]
    UI <--> LS
  end
  subgraph Vercel["Vercel (Next.js server)"]
    Pages["Server-rendered pages<br/>(static + partial prerender)"]
    Health["GET /api/health"]
    Chat["POST /api/ai/chat<br/>guardrails, rate limit"]
    WS["GET /api/workspace<br/>deny by default (503)"]
  end
  Gateway["Vercel AI Gateway<br/>(future integration; code-gated off)"]
  UI -->|HTTPS| Pages
  UI -->|same-origin JSON| Chat
  Chat -.->|redacted prompt| Gateway
```

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Routes | `src/app/(public)`, `src/app/(workspace)`, `src/app/api` | Public pages with marketing chrome; workspace pages inside the app shell; API route handlers |
| Route registry | `src/content/routes.ts` | Single source of truth for navigation, page titles, status badges and the e2e route test |
| Content | `src/content/*` | Curriculum (proposed), research references, lab catalogue |
| Domain logic | `src/lib/**` | Pure, unit-tested functions: hours and timers, tasks, reports, approvals, labs, AI guardrails, permissions, backup |
| Persistence | `src/lib/local-store.ts` | Versioned, schema-validated localStorage store with corruption backup and cross-tab sync |
| UI | `src/components/**` | Feature views built from shadcn/ui primitives |

## Key flows

**Time tracking.** The timer stores `runningSince` and `accumulatedMs`, not a ticking counter, so elapsed time survives reloads and pauses. Stopping a timer creates a session from active time only; sessions shorter than one minute are discarded. Each session is attributed to the week it starts in (Monday 00:00, America/New_York by default, DST-aware). Manual entries are validated: at most 12 hours, not in the future, and checked for duplicates and overlaps. Corrections require a reason and keep their history.

**Weekly report.** The draft is generated from tasks, sessions, lab status and anonymous support-topic counts. Any edit clears the "reviewed" flag. Copy, download and print stay disabled until the TA confirms the review. Nothing is sent anywhere.

**AI chat.** The request passes through these steps in order:

1. Same-origin check.
2. Content-type check.
3. Rate limit.
4. Size limit.
5. Zod validation.
6. PII redaction.
7. Prompt-injection screen.
8. Graded-work screen.
9. BM25 retrieval over approved course knowledge.
10. Answer generation: a simulated answer, or a live model call (only when configured and the earlier screens pass).
11. Output filter: removes leaked prompt markers, markdown images and HTML, and redacts PII.

The response always states whether it was `simulated` or `live` and lists its citations.

**Authorization.** `src/lib/auth/permissions.ts` defines roles and permissions. Demo roles grant only `demo:use` and `labs:run`. `requireSession` returns 503 until a provider is configured, then 401 until a verifier is implemented. It never trusts roles supplied by the client. No role has `grades:finalize`.

## Rendering

The app uses Cache Components with partial prerendering:

- Most pages are static shells. Client components hydrate and read localStorage after mount.
- Request-time data such as `/admin` configuration and `searchParams` sits inside `<Suspense>`.
- The clock is never read during prerender. Components use `useNow()`, whose server snapshot is 0.

## Deliberately not included (v1.0.0)

- **No database, auth or multi-user features:** blocked on institutional approval and infrastructure.
- **No server-side code execution** for labs.
- **No microservices.** One deployable unit is enough for the documented requirements.
- **No Mermaid, KaTeX or MDX at runtime:** deferred to keep the bundle and CSP small (ADR-008).

Decision records: [docs/DECISIONS.md](docs/DECISIONS.md).
