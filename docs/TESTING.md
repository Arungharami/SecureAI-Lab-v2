# Testing

## Suites

| Suite | Tool | Location | What it covers |
| --- | --- | --- | --- |
| Unit | Vitest (Node, `TZ=Asia/Tokyo` to catch timezone assumptions) | `tests/unit` | Time zones and DST, hour summaries and warnings, timer, manual entry validation, conflicts, corrections, CSV safety, task workflow, reports, approvals, all three lab engines, AI guardrails and chat pipeline, permissions, session denial, backup validation, audit log, readiness tracker (evidence-gated confirmation, follow-ups, blockers, normalization, backup round-trip) |
| Routes | Playwright | `tests/e2e/routes.spec.ts` | Every route in the registry returns 200, renders an `h1`, shows "Not implemented" when planned, and logs no console errors; unknown routes return 404 |
| Flows | Playwright | `tests/e2e/ta.spec.ts`, `labs.spec.ts` | Task creation and persistence, timer start/pause, manual entry, report review gating, readiness evidence gating and persistence, lab interactions |
| Security | Playwright | `tests/e2e/security.spec.ts` | Workspace API denial with spoofed roles, health output without secrets, cross-origin chat rejection, graded-work refusal, security headers |
| Accessibility | Playwright + axe-core | `tests/e2e/a11y.spec.ts` | WCAG 2.1 A/AA rules on 14 key pages in light and dark color schemes |
| Mobile | Playwright (Pixel 7) | `tests/e2e/mobile.spec.ts` | Mobile navigation, no horizontal overflow on six pages, theme toggle reachable |

## Running

```bash
npm test                 # unit (via scripts/vitest.mjs)
npm run test:reliability # three clean/warm unit runs
npm run build            # e2e runs against the production build
npx playwright install chromium   # first time only
npm run test:e2e
```

## Troubleshooting

### All Vitest suites fail at once (root cause found 2026-12-13)

Symptom: every suite reports `Cannot read properties of undefined (reading 'config')` or `Vitest failed to find the current suite`, even a one-line test.

Root cause: on Windows, when the shell's working directory has a lower-case drive letter (`c:\...`, as the VS Code terminal and Git Bash `cd /c/...` produce), the Vitest CLI module loads from a `c:/` path while test files resolve `vitest` through Vite as `C:/...`. Node treats these as two module instances, so `describe` in the test file has no runner state.

Evidence (Windows 11, Node 26.4.0, Vitest 5.1.2): from a `c:\` working directory a trivial test failed on six consecutive launches (`npx vitest`, `node node_modules/vitest/vitest.mjs`, `npm test`). From `C:\` it passed. A fresh, empty cache directory did not help, so the earlier stale-cache explanation was wrong; deleting `node_modules/.vite` only appeared to fix it because later runs happened from a different shell. Changing the directory inside Node after the CLI path was resolved did not help either.

Fix: `npm test`, `npm run test:watch` and `npm run test:reliability` launch Vitest through `scripts/vitest.mjs`, which normalizes the drive letter of the working directory and of the Vitest entry path before spawning. After the change, `npm test` and all three reliability runs passed from the previously failing `c:\` directory. Running `npx vitest` directly from a lower-case drive can still fail; use the npm scripts. Linux and macOS CI are unaffected.

`fsModuleCache: false` stays in `vitest.config.mts` as a conservative setting; it was not the cause.

### Reliability sequence

`npm run test:reliability` runs three separate Vitest processes against one new, empty temporary cache directory (clean, warm-1, warm-2). It stops at the first failure with that run's exit code, and there are no retries. CI runs it after `npm ci` and the normal unit suite. Temporary directories use the `secureai-vitest-` prefix in the OS temp directory.

### Remote end-to-end runs

For a deployment the test runner can reach, set `E2E_BASE_URL` to the exact HTTPS origin and run `npm run test:e2e`; this disables the local web server. Do not save Vercel authentication state, bypass tokens or protected traces in the repository. Previews are protected by Vercel Authentication; do not turn protection off to run tests. To run against a protected preview, use Vercel's share-link workflow to create a browser storage state outside the repository, and pass it via a temporary Playwright config that is never committed. In remote runs the route test ignores console errors from `vercel.live` (the platform toolbar, which the app's CSP blocks by design), and the workspace-denial test does not override the platform's auth cookie.

## Reporting results

Report only results from commands that were actually run, with the command and the pass/fail counts. Do not report tests as passing based on expectations.
