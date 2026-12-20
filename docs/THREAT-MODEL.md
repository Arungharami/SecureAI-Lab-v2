# Threat model (STRIDE)

Scope: v1.0.0 public demonstration on Vercel. Method: STRIDE per element of the data-flow diagram in [ARCHITECTURE.md](../ARCHITECTURE.md).

## Assets

1. Integrity and trustworthiness of the platform (it must not be mistaken for official FAU or instructor decisions).
2. The TA's personal tracking data (in the TA's own browser).
3. Server secrets (AI Gateway key, future auth credentials).
4. Availability and cost of the AI endpoint.
5. Confidential prompt instructions and course materials.

## Trust boundaries

- **TB1**: browser ↔ Vercel server (all client input is untrusted).
- **TB2**: server ↔ AI Gateway / model provider (only in live mode).
- **TB3**: page ↔ retrieved or pasted content inside labs and chat (untrusted text that may contain instructions).

## Analysis

| STRIDE | Threat | Mitigation | Residual risk |
| --- | --- | --- | --- |
| **S**poofing | Visitor claims to be the professor or TA by switching the demo role or sending role headers | Demo roles grant nothing server-side; `requireSession` ignores client role hints; persistent "demonstration" banners | Low |
| Spoofing | Site mistaken for an official FAU service | Disclaimers on every public page and footer; `noindex`; no FAU logos | Medium: social; keep disclaimers |
| **T**ampering | Malicious backup import or edited localStorage | Zod validation on read, write and import; corrupt values are backed up then reset | Low |
| Tampering | Prompt injection via chat or lab documents | Injection screen; instruction hierarchy in prompts; injection requests never reach a live model; output filter | Medium: novel phrasing |
| **R**epudiation | Disputed time corrections or approvals | Corrections require reasons and keep history; approval history; local audit log (demonstration only) | Medium: no server audit until v2 |
| **I**nformation disclosure | Secrets in client bundle or logs | `server-only` modules; no `NEXT_PUBLIC_` secrets; errors logged by name; gitleaks in CI | Low |
| Information disclosure | System prompt or confidential material leaked by the model | Secret markers detected and blocked by the output filter; prompts never sent to the client | Low–medium |
| Information disclosure | Personal data sent to the AI provider | Offline by default; PII redaction before any model call; policy forbids protected data | Low |
| Information disclosure | Another user's TA records via URL or API | No server-side records; workspace API denies by default | Very low |
| **D**enial of service | Chat endpoint flooding / cost abuse | Same-origin check, 8 KB body limit, 2,000-char input, 600 output tokens, per-instance rate limit | Medium if live AI is enabled; add Vercel Firewall rules |
| **E**levation of privilege | Reaching admin or approval actions | No server actions mutate shared state; permission matrix grants no demo role privileged permissions; `grades:finalize` granted to nobody | Low |
| Elevation of privilege | XSS through rendered content | React escaping; no untrusted HTML rendering; CSP `object-src 'none'`, `base-uri 'self'` | Medium until nonce CSP (ADR-004) |

## Out of scope

Compromise of the visitor's device or browser, of Vercel, of GitHub accounts, or of the model provider.

## Review

Revisit this model before enabling live AI publicly, adding authentication (v2) or any pilot with students (v3).
