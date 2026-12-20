# Agent and contributor rules

Instructions for AI coding agents and human contributors working in this repository.

## Non-negotiable boundaries

- Never commit credentials, `.env` files with values, signed employment documents, private emails, student records or personal identification information.
- Do not store real student submissions, names, IDs, scores or grades. Use synthetic data only (IDs like `SYN-001`).
- Do not implement automatic grading, grade submission to Canvas, or automatic sending of reports or emails. Humans review before anything is shared.
- A demo role must never be treated as real authorization. Server checks use server-verified sessions only; client-supplied role hints are ignored.
- Labs are deterministic simulations. Do not add network scanning, exploit automation, credential attacks, malware, or execution of user-supplied code.
- Never fabricate citations, DOIs, dates, results, test outcomes, deployments or approvals. Omit an identifier you cannot verify.
- Do not invent official course dates, examination schedules, grading policies or textbooks. Curriculum stays labelled "Proposed Curriculum — Pending Professor Approval".
- New unconfirmed governance items start as Pending or Proposed, never Completed.
- Secrets are server-only (`server-only` imports; never `NEXT_PUBLIC_`). Do not log request bodies or secrets.

## Engineering conventions

- Register every route in `src/content/routes.ts` with an honest status (`functional`, `demo`, `planned`).
- Validate all external input (request bodies, imported files, local storage) with Zod.
- Business logic lives in `src/lib/**` as pure, unit-tested functions; components stay thin.
- Use the shared clock hook (`src/lib/use-now.ts`) instead of `Date.now()` during render.
- Before a pull request: `npm run check`, `npm run build`, `npm run test:e2e`.
- Do not force-push, skip hooks, or bypass required checks. Substantial changes to `main` need review.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
