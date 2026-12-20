# Contributing

Read [AGENTS.md](AGENTS.md) first. Its boundaries apply to every contribution, human or AI.

## Workflow

1. Branch from `main` using `feat/…`, `fix/…`, `docs/…` or `release/…`.
2. Keep changes focused. Register new routes in `src/content/routes.ts` with an honest status.
3. Add or update unit tests for logic in `src/lib/**` and e2e tests for user flows.
4. Run locally:
   ```bash
   npm run check        # typecheck + lint + unit tests
   npm run build
   npm run test:e2e
   ```
5. Open a pull request using the template sections below. Substantial changes to `main` require review; do not force-push or bypass checks.

## Pull request description

- **Summary**: what changed and why
- **Status**: Completed / In progress / Planned / Blocked / Pending professor approval
- **Testing**: commands run and their actual results
- **Security & privacy**: new inputs, data stored, permissions affected
- **Screenshots**: for UI changes (light and dark)

## Commit messages

Conventional style: `feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`.

## Content rules

- Citations must be verifiable; omit identifiers you cannot confirm.
- Curriculum, dates and policies remain proposals until the professor approves them; record approvals in [docs/APPROVAL-REGISTER.md](docs/APPROVAL-REGISTER.md).
- Synthetic data only.
