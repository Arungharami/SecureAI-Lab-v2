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
- **TB2**: server ↔ AI Gateway / model provider (future hosted mode; provider calls are code-gated off in this release).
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
| **D**enial of service | API flooding / cost abuse | Hosted inference is code-gated off; same-origin checks where applicable, bounded request-body reads, Zod field limits, model token limits and per-instance rate limits | No hosted inference cost exposure in this release; per-instance limits are insufficient if hosted execution is enabled |
| **E**levation of privilege | Reaching admin or approval actions | No server actions mutate shared state; permission matrix grants no demo role privileged permissions; `grades:finalize` granted to nobody | Low |
| Elevation of privilege | Replaying or bypassing agent/MCP approval | Approval tokens are single-use, short-lived, graph/tool-bound and issued by server endpoints | Medium until durable authenticated sessions exist |
| Information disclosure | Future hosted embedding text or model messages sent to a provider | Hosted calls are code-gated off; server-only provider configuration, PII redaction and explicit execution-mode labeling are required before any future enablement | Medium after authorization; provider terms and data-flow review required |
| **S**SRF | Runtime connectivity endpoint used to reach internal or remote services | Ollama URL restricted to HTTP loopback on port 11434; redirects rejected | Low; the local Ollama service itself must still be trusted |
| Denial of service | Agent graph or TensorFlow.js resource exhaustion | Graph size limits, tool budgets, execution timeout and bounded browser training controls | Low–medium |
| Elevation of privilege | XSS through rendered content | React escaping; no untrusted HTML rendering; CSP `object-src 'none'`, `base-uri 'self'` | Medium until nonce CSP (ADR-004) |

## Out of scope

Compromise of the visitor's device or browser, of Vercel, of GitHub accounts, or of the model provider.

## Review

Revisit this model before enabling live AI publicly, adding authentication (v2) or any pilot with students (v3).
