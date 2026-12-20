# Vercel deployment report

Scope: preview deployments only. Production has not been changed.

## Project

| Item | Value |
| --- | --- |
| Project | `secureai-lab`, ID `prj_fmAo1nIeycFRenkIqJiUzaA9BKa4` |
| Team | `aruns-projects-ba93fc58` (`team_r62VZS6u8GtiCFAvauwwqo6B`) |
| Dashboard | https://vercel.com/aruns-projects-ba93fc58/secureai-lab |
| Repository | `Arungharami/SecureAI-Lab`; previews are created automatically by the Git integration on push |
| Framework / root / Node | Next.js, repository root, Node `24.x` |
| Install / build | `npm ci` / `npm run build` (from `vercel.json`) |
| Protection | Vercel Authentication, `all_except_custom_domains`. Kept on. |
| Production guards | `vercel.json` disables Git deployments for `main`; the project's ignored-build command skips `main`; automatic custom-domain assignment is disabled |
| Environment variables | None. Synthetic data and simulated AI are the defaults. |
| Assigned domain | `secureai-lab-iota.vercel.app`. The preferred `secureai-lab.vercel.app` is not assigned, and its availability has not been checked. |

## Deployments

| Role | Deployment | Commit | Target | State |
| --- | --- | --- | --- | --- |
| Production (baseline, unchanged) | `dpl_8SPSb5RhV3HHFZS6HAqLPt3jpYpV` | `04ce281` (main) | production | READY |
| Previous preview (baseline) | `dpl_7GrLSGhYda6H1S5gB8Sbh1rRoqeL` | `f42f07c` | staging (non-production) | READY |
| Release preview | `dpl_FFaEj2TpPxM4S56HRcCmXwWDntpA` | `d758696` | preview | READY |
| Release preview with mobile fix | `dpl_GeqKypoPusXdW2MV1RDZjVrfWagU` | `ab26305` | preview | READY |

The release preview for `d758696` is at https://secureai-8ms55o86g-aruns-projects-ba93fc58.vercel.app and requires Vercel sign-in ([inspector](https://vercel.com/aruns-projects-ba93fc58/secureai-lab/FFaEj2TpPxM4S56HRcCmXwWDntpA)).
- Timing: queued about 66 s, then the build (install, compile, typecheck, 69 generated entries) took 46 s. Ready about 52 s after the build started, in `iad1`.
- Build log: no errors, and it ran on Node 24.x. The cache was skipped because the Node version changed from 26.x to 24.x.
- Warnings: npm `ERESOLVE` peer-range notices for `eslint-plugin-import` and `eslint-plugin-jsx-a11y` (dev-only, from `eslint-config-next` with ESLint 10), and a platform npm notice about `cache-dir`. Neither affects runtime.

Later commits on the branch get their own previews. The PR shows the preview for the branch head.

## Live verification of `d758696` (2026-12-14)

Access used Vercel's authenticated share-link workflow. Protection was not disabled, and no link, cookie or token was committed.

- `/api/health` returned 200 with `privateWorkspace: disabled`, `academicPilot: disabled`, `ai.mode: simulated` and no secrets. The full security header set is present (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP, `X-Robots-Tag: noindex`).
- `/api/workspace` returned 503 (fail closed) with a forged `x-demo-role: professor` and a forged bearer token. Without Vercel sign-in the request is redirected (302) by deployment protection.
- Playwright suite against the live preview (`E2E_BASE_URL`): 107 passed, 0 failed, 0 skipped. That covers every registered route, the three labs, the TA flows including the readiness tracker, offline AI with the graded-work refusal, cross-origin rejection, axe WCAG 2.1 AA on 14 pages in light and dark mode, and mobile.
- Two test-harness adjustments were needed for remote runs, with no application change. First, on previews Vercel injects its feedback toolbar from `vercel.live`, and the app's CSP blocks it, which logs a console error. The route test ignores only that message during remote runs. Second, the spoofed `cookie` header replaced the Vercel auth cookie, so remote runs send only the forged role header and bearer token.
- Visual review of the live preview at 1440, 820 and 390 px found the workspace header overflowing on phones (document 494 px wide at 390 px; the theme toggle was off-screen). Fixed in the following commit, with mobile overflow regression tests for six pages.

## Live verification of `ab26305` (2026-12-14)

Preview: https://secureai-azl66irj9-aruns-projects-ba93fc58.vercel.app ([inspector](https://vercel.com/aruns-projects-ba93fc58/secureai-lab/GeqKypoPusXdW2MV1RDZjVrfWagU)). It reached READY 36 s after the build started, using the build cache. CI run 49401493584 passed all three jobs, including 113 e2e tests on Node 24. The full Playwright suite against this preview passed 113 of 113, including the new mobile overflow checks.

Any later commit that changes only documentation will produce its own preview. Check its READY state before review.

## Other Vercel projects connected to this repository (found 2026-12-14)

The PR checks show two more projects that also build every push. This session did not create them and has not changed them.

| Project | ID | Created | Node / framework | Protection | Domains |
| --- | --- | --- | --- | --- | --- |
| `secureai-lab-iota` | `prj_IQR9sbG8wQEwegrPNE12KQa30XhA` | 2026-12-14 21:38 UTC | 24.x / Next.js | Vercel Authentication | `secureai-lab-iota-beige.vercel.app`, … |
| `secureai-lab-uj8g` | `prj_ZH8Ryi5iKzg78v4zAINgZK8jz6kQ` | 2026-12-13 | 26.x / none | Vercel Authentication | `secureai-lab-uj8g.vercel.app`, … |

The canonical project is `secureai-lab`; it holds `secureai-lab-iota.vercel.app`. The maintainer should decide whether to disconnect or delete the duplicates. The repository's `vercel.json` (Git deployments disabled for `main`) applies to them too. Whether they also have the project-level ignored-build step and disabled automatic domain assignment has not been checked.

## Not done

- No promotion, merge to `main`, release tag, domain purchase, database, identity provider or AI key.
- The Vercel toolbar remains blocked by CSP on previews. Allowing it would require adding `vercel.live` to the preview CSP; that has not been done.
