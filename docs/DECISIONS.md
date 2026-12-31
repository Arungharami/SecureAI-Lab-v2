# Architecture decision records

Format: context → decision → consequences. Status: Accepted unless noted.

## ADR-001: Single Next.js application on Vercel
**Context.** One maintainer, ten hours a week of TA work, no institutional infrastructure. **Decision.** One Next.js App Router application; no microservices. **Consequences.** Simple deployment and review; scaling needs are modest for a course.

## ADR-002: Browser-local persistence for v1.0.0
**Context.** No approved identity provider or database; personal TA records must never be exposed through URLs or APIs. **Decision.** Store all workspace data in `localStorage` through a Zod-validated, versioned store (`src/lib/local-store.ts`), with JSON export/import. **Consequences.** No server data to breach and no cross-user exposure. Data is device-bound, can be lost when site data is cleared, and is readable by anyone using the device. Backups are the user's responsibility.

## ADR-003: Deny-by-default private workspace API
**Decision.** `/api/workspace` exists to fix the contract and is protected by `requireSession`, which returns 503 until configured and 401 until a verifier is implemented. Client-supplied role headers and cookies are ignored. **Consequences.** Role switching in the UI cannot unlock server data.

## ADR-004: CSP without nonces (temporary)
**Context.** Nonce-based CSP forces dynamic rendering of every page under Cache Components. **Decision.** Static CSP in `next.config.ts` with `'unsafe-inline'` scripts, strict `object-src`, `base-uri`, `form-action` and `frame-ancestors`. **Consequences.** Weaker XSS mitigation; offset by never rendering untrusted HTML. Revisit in v1.1.

## ADR-005: Offline simulated AI by default
**Decision.** Assistants answer from BM25 retrieval over approved course knowledge without network calls. Hosted inference is code-gated off; `AI_MODE=live` and `AI_GATEWAY_API_KEY` alone cannot activate it. Responses are labelled as deterministic demonstrations. **Consequences.** No provider cost or conversation data leaving the app in this release; answers are less fluent. Re-enable only after server-verified authentication and durable shared rate/spending controls are implemented and approved.

## ADR-006: Layered AI guardrails before and after the model
**Decision.** PII redaction, prompt-injection screening and graded-work refusal run before any model call; injection and graded-work requests never reach a live model. Output is filtered for leaked prompt markers, images and HTML. **Consequences.** Pattern-based screens can miss novel attacks; they reduce, not eliminate, risk.

## ADR-007: In-memory rate limiting
**Decision.** Fixed-window limiter (20 requests/minute per client key, bounded key map) in the chat route. **Consequences.** Per instance and reset on cold start; it is not a spending control and cannot protect hosted inference across serverless instances. Hosted inference remains code-gated off until durable shared rate and spending limits are verified.

## ADR-008: Defer Mermaid, KaTeX and MDX
**Decision.** Learning content is typed TypeScript data rendered by components; diagrams use HTML/CSS. **Consequences.** Smaller bundle and simpler CSP. Revisit when content needs equations or complex diagrams.

## ADR-009: Route registry as the source of truth
**Decision.** `src/content/routes.ts` drives navigation, status badges, the command palette, the landing page counts and the e2e route test. **Consequences.** A page cannot silently claim to be functional; every planned route renders an explicit "Not implemented" page.

## ADR-010: Week attribution and time zone
**Decision.** Sessions belong to the week (Monday 00:00) in which they start, in the configured IANA time zone (default America/New_York), using DST-aware conversion. **Consequences.** Sessions crossing midnight Sunday count toward the starting week; documented in the TA handbook.
## Release preparation decisions (2026-12-13)

- Preserve existing implementation and use the existing Vercel project. Configure Next.js / Node 24 and keep deployment protection enabled.
- Disable automatic main deployments and automatic custom-domain assignment while production approval is pending. Preview authorization does not permit merging or promotion.
- Root cause of the all-suites Vitest failure found: a lower-case Windows drive letter in the working directory loads two Vitest instances. Launch Vitest through `scripts/vitest.mjs`, which normalizes the drive letter. Keep three clean/warm runs in CI as a regression check. `fsModuleCache: false` stays but is not the fix.
- The Spring 2027 readiness center is an interactive, browser-local tracker (status, priority, follow-up date, evidence reference, blocker, notes). Confirmed requires an evidence reference, enforced in the Zod schema. It is included in backup and restore. It records what the TA was told; it is not an approval record.
- Node 24: `engines` is `24.x`, `.nvmrc` is `24`, CI reads `.nvmrc`, and the Vercel project uses `24.x`.
