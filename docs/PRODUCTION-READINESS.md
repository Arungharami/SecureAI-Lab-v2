# Production readiness

Status: Pending maintainer production approval. RC1 preview authorization does not permit merging, tagging a release, assigning production domains, or promoting production.

Phase V release-candidate evidence and remaining gates are summarized in [RELEASE-READINESS-MATRIX.md](RELEASE-READINESS-MATRIX.md) and [PHASE-V-IMPLEMENTATION-REPORT.md](PHASE-V-IMPLEMENTATION-REPORT.md).

- [ ] Final RC1 commit has passing typecheck, lint, unit, reliability, build, end-to-end, audit and secret checks.
- [ ] Protected preview for the exact RC1 commit is READY; deployment metadata and logs are recorded.
- [ ] Live route, interaction and accessibility review for the RC1 preview is complete. Prior preview results apply only to their recorded commits.
- [ ] GitHub required checks and review protections are verified on main.
- [ ] Maintainer explicitly approves merge and publication; academic approvals remain separate.
- [ ] Confirm assigned production domain and whether the preferred domain is available.
- [ ] Change package version and lockfile together in a reviewed release commit.
- [ ] After approval, stage a production build of the reviewed main SHA without assigning domains, verify it, then promote that build.
- [ ] Confirm `/api/health`, offline AI, unauthorized `/api/workspace` denial, headers, key public routes, 404 and static assets after promotion.
- [ ] Only after verified publication, create the `v1.0.0` tag on the released SHA and record AR-10 with evidence.

Deployment guards: `vercel.json` disables Git deployments for main. The project ignored-build command skips main and automatic custom-domain assignment has been disabled. Leave these guards until an approved production workflow is ready. The guards are not a substitute for repository reviews or Vercel access control.

Previous deployment results in [VERCEL-DEPLOYMENT-REPORT.md](VERCEL-DEPLOYMENT-REPORT.md) refer to earlier commits and must not be treated as RC1 evidence.

Rollback: record the last healthy production deployment ID before publication. If post-release smoke tests fail, use Vercel rollback to that verified production deployment; do not point production at an arbitrary preview. Revert the faulty change through a reviewed PR. Verify health, authorization and critical routes again. Check whether automatic assignment remains disabled after rollback.

Monitoring proposal: review Vercel build/runtime errors and health failures after deployment; add privacy-preserving exception monitoring only after approval, with request-body and credential redaction. No paid monitoring, database or AI service is provisioned by this release.
