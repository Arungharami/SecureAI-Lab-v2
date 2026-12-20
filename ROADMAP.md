# Roadmap

Status labels: **Completed**, **In progress**, **Planned**, **Blocked**, **Pending professor approval**.

## v1.0.0: public demonstration (release candidate)

| Item | Status |
| --- | --- |
| Foundation, design system, security headers | Completed |
| TA operating system (tasks, tracker, reports, operations) | Completed |
| Labs 01 Secure Coding, 02 Prompt Injection, 04 Agent Security | Completed |
| Professor and student demonstrations | Completed (demo) |
| AI assistants, offline simulated mode | Completed (demo) |
| Research library, experiments, analytics, settings, admin views | Completed |
| Unit, e2e, accessibility and security tests; CI | Completed |
| Preview deployment on Vercel | Pending maintainer confirmation |
| Production release | Pending review and approval |
| Proposed 16-module curriculum | Pending professor approval |
| TA allocation split (3/2/2/1/1/1 h) | Pending professor approval |

## v1.1.0 plan (proposed, not started)

v1.1.0 begins only after v1.0.0 is approved and released. Nothing below is implemented, provisioned or purchased.

| Track | Scope | Dependencies and costs | Main risks | Approval gate |
| --- | --- | --- | --- | --- |
| A: Secure personal TA workspace (first) | Authentication; persistent personal tasks and work hours; cross-device sync; secure work-hour tracking; personal reports; semester organization; server-side backup and recovery. Apply the draft owner-only RLS schema only after review. | Approved identity provider and database; hosting cost needs a scoped quote | Session theft, authorization mistakes, data loss, retention | Infrastructure approval (AR-08) and explicit spend approval |
| B: Academic operations intelligence | Professor-approved responsibilities; weekly course planning; office-hours preparation; lab readiness; general student-support workflows (no student records); approval management that builds on the readiness tracker | Requires the professor's confirmed duties (AR-11) | Presenting unconfirmed items as official | Professor confirmation per item |
| C: Advanced AI security labs | Secure RAG, explainable phishing detection, synthetic threat analysis, data privacy engineering, model robustness evaluation. All deterministic and synthetic, with no external targets | Content review and accessibility effort | Unsafe content; leaking assessment material | Professor content approval |
| D: AI intelligence | Optional Vercel AI Gateway; approved knowledge retrieval; course-aware tutoring; TA planning help; research help; evaluation and hard cost limits | Usage-based provider charges; budget must be set before any key is created | Prompt injection, private-data disclosure, hallucination, cost overrun | Provider, data, budget and live-mode approval (AR-05) |

Order: A's security foundation comes before any private persistence. B and C can proceed on synthetic content while approvals are pending. D depends on approved content and cost controls.

Longer-term version themes: v1.2 advanced labs, v1.3 AI copilots and RAG, v1.4 professor-approved course operations, v1.5 research and learning analytics (IRB review before any student data), v2.0 integrated platform. Each is subject to the same gates.

## Laboratory/content backlog

| Item | Status |
| --- | --- |
| Lab 03 Secure RAG (poisoned retrieval, provenance filtering) | Planned |
| Lab 05 Phishing Detection (synthetic corpus, precision/recall) | Planned |
| Labs 06–10 (threat detection, data privacy, model evaluation, defensive security, project studio) | Planned |
| Nonce-based CSP (ADR-004) | Planned |
| Downloadable offline notebooks | Planned |
| Mermaid/KaTeX rendering in learning content (ADR-008) | Planned |

## v2.0: private TA workspace

| Item | Status |
| --- | --- |
| Identity provider (university SSO preferred) | Blocked: needs institutional approval and credentials |
| Postgres with row-level security (owner-only policies) | Blocked: needs infrastructure decision |
| Server-side session verification in `requireSession` | Planned |
| Server audit log | Planned |
| Durable rate limiting | Planned |

## v3.0: authorized academic pilot

| Item | Status |
| --- | --- |
| Written approval from professor and appropriate FAU authorities | Blocked |
| Research-ethics (IRB) review before any student data collection | Blocked |
| Accessibility audit by the university | Planned |
