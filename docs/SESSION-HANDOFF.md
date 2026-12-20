# Session handoff

For the next engineer or AI agent. Update this file after each milestone. Never put credentials, tokens, private messages or student information here.

Last updated: 2026-12-14.

## Objective

Release candidate SecureAI Lab v1.0.0: verify it, deploy a protected Vercel preview, and prepare production for the maintainer's approval. Do not merge PR #1, promote to production or create the `v1.0.0` tag without explicit approval.

## Where things are

| Item | Value |
| --- | --- |
| Repository | https://github.com/Arungharami/SecureAI-Lab (private) |
| Branch | `feat/secureai-foundation` (PR #1 → `main`) |
| Previous verified baseline | `f42f07c` (CI 3/3 passed; preview `dpl_7GrLSGhYda6H1S5gB8Sbh1rRoqeL` READY) |
| Release commit | `d758696`: CI run 49398896689 passed 3/3; preview `dpl_FFaEj2TpPxM4S56HRcCmXwWDntpA` READY and live-verified (107/107). A follow-up commit fixes the mobile header and updates docs; check its CI and preview. |
| Vercel project | `secureai-lab` (`prj_fmAo1nIeycFRenkIqJiUzaA9BKa4`), team `aruns-projects-ba93fc58` |
| Production | Still the baseline `dpl_8SPSb5RhV3HHFZS6HAqLPt3jpYpV` (main `04ce281`). Domain `secureai-lab-iota.vercel.app`. Not updated. |
| Protection | Vercel Authentication (`all_except_custom_domains`), kept on |

## Completed in the recovery session (2026-12-13 → 14)

- Reviewed all 22 interrupted changes. Removed a stray BOM from `docs/DEPLOYMENT.md`. Lockfile changes are limited to `engines` and optional bundled wasm metadata.
- Node 24: `engines: "24.x"`, `.nvmrc` = `24`, both CI jobs use `node-version-file: .nvmrc`, and the Vercel project uses `24.x`. `npm ci` was run clean.
- Vitest root cause found and fixed (see [TESTING.md](TESTING.md#all-vitest-suites-fail-at-once-root-cause-found-2026-12-13)): a lower-case Windows drive letter loads Vitest twice. The npm scripts now launch through `scripts/vitest.mjs`.
- `/ta/readiness` is now an interactive tracker: `src/lib/ta/readiness.ts` (pure, tested), `readiness-store.ts`, `src/components/ta/readiness-view.tsx`. It is included in backup and restore and logs status changes to the local audit log.
- Tests added: `tests/unit/readiness.test.ts` (8), an e2e evidence-gating flow, and accessibility coverage for `/ta/readiness`.
- Docs updated: TESTING, KNOWN-LIMITATIONS, DECISIONS, CHANGELOG, ROADMAP (v1.1.0 tracks A–D), RELEASE-v1.0.0, SPRING-2027-TA-READINESS, this file.

## Local results (Windows 11, Node 26.4.0, run from a lower-case `c:\` directory)

| Check | Command | Result |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 problems |
| Unit | `npm test` | 100 passed, 8 files |
| Reliability | `npm run test:reliability` | clean / warm-1 / warm-2: 100 passed each |
| Build | `npm run build` | Pass; 69 generated entries |
| End-to-end + a11y | `npm run test:e2e` | 107 passed, 0 failed, 0 skipped |
| Audit | `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Secret scan | gitleaks (CI only; not installed locally) | Passed in CI on `d758696` |
| Live preview | Playwright with `E2E_BASE_URL` (authenticated share-link state, not committed) | 107 passed on `d758696` |
| After the mobile fix | `npm run check`; `npm run test:e2e` (local) | 100 unit passed; 113 e2e passed |
| `ab26305` | CI run 49401493584; preview `dpl_GeqKypoPusXdW2MV1RDZjVrfWagU` | CI 3/3 passed (113 e2e); preview READY; 113/113 live |

## Remaining

1. Code verified through `ab26305`. The docs-only commit that follows needs only a CI check and a READY preview.
2. Maintainer review of PR #1. Merge, production promotion and the `v1.0.0` tag need explicit approval; follow [PRODUCTION-READINESS.md](PRODUCTION-READINESS.md).
3. Academic items AR-01…AR-12 stay Pending until Dr. Cardei or the institution confirms them.
4. Blocked: private workspace (identity provider + database, AR-08); academic pilot (institutional and IRB review); live AI (approved provider, budget, AI Gateway key).

## Known issues

- Two duplicate Vercel projects (`secureai-lab-iota`, `secureai-lab-uj8g`) also build this repository. They were not created or changed by this session, and the maintainer must decide whether to keep them. See the [deployment report](VERCEL-DEPLOYMENT-REPORT.md).

- Running `npx vitest` directly from a lower-case `c:\` directory still fails; use `npm test`.
- On previews the Vercel toolbar is blocked by CSP (one console error). This is intentional.
- Local Node is 26.4; the engine range is 24.x (npm prints EBADENGINE). Node 24 is exercised in CI and on Vercel.

## Next action

Run `gh pr checks 1` and check the latest Vercel preview for the branch head. If both are green, ask the maintainer to review PR #1.
