# Security policy

## Reporting a vulnerability

Report suspected vulnerabilities privately through this repository's **Security → Report a vulnerability** (GitHub private advisory). Do not open a public issue. Include steps to reproduce and the impact you observed. Only test against your own browser session; do not attempt to access other users' data or degrade the service.

## Supported versions

Only the latest release on `main` is supported.

## Security model (v1.0.0)

| Control | Implementation |
| --- | --- |
| No server-side user data | All workspace data lives in the visitor's browser; the server has no database |
| Deny by default | `/api/workspace` returns 503 until authentication is configured, then 401 until a session verifier exists. Client role hints are ignored |
| Least privilege | Demo roles grant only `demo:use` and `labs:run`; no role can finalize grades (`src/lib/auth/permissions.ts`) |
| Input validation | Zod schemas for API bodies, imports and localStorage; request size limits (8 KB chat, 2 MB backup import) |
| AI guardrails | Same-origin check, rate limit (20/min per client, best-effort), PII redaction, injection screening, graded-work refusal, output filtering, versioned system prompts kept on the server |
| Output safety | No `dangerouslySetInnerHTML` for user or model content; CSV export neutralizes spreadsheet formulas |
| Headers | CSP (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`), HSTS in production, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, `X-Frame-Options: DENY`; API responses `no-store` |
| Secrets | Server-only modules (`import "server-only"`), never `NEXT_PUBLIC_`; errors are logged by name only |
| Labs | Deterministic in-browser simulations; no network targets, scanning, exploitation or code execution |
| Supply chain | CI: type check, lint, unit and e2e tests, `npm audit`, gitleaks secret scan |

## Known limitations

- The CSP allows `'unsafe-inline'` scripts because the framework injects inline bootstrapping; nonce-based CSP is planned (ADR-004).
- The rate limiter is per server instance and resets on cold start (ADR-007). Use Vercel Firewall rules for stronger limits if live AI is enabled.
- localStorage is readable by anyone with access to the device and by any script running on the origin. Do not store sensitive data in the demo.
- The local audit log is a demonstration aid and has no evidentiary value.

See [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) for the STRIDE analysis.
## Release review boundaries

The v1.0.0 preview retains Vercel authentication protection. Synthetic application demo roles do not bypass server authorization. Private workspace authentication remains unimplemented and fails closed. No live AI credentials or academic pilot are required. See [known limitations](docs/KNOWN-LIMITATIONS.md) and [production release gates](docs/PRODUCTION-READINESS.md).
