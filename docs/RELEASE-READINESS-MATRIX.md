# SecureAI Lab 3.0 — Release Readiness Matrix

Status date: 2026-12-29
Branch: `feature/secureai-studio-v3`

This matrix distinguishes implemented behavior from live integrations. It does not represent production approval or instructor endorsement.

## Classification

- **Implemented and tested** — source is present and covered by unit or browser tests.
- **Live integration verified** — an authorized live service produced verified results.
- **Implemented but live unverified** — implementation exists, but credentials or infrastructure are unavailable.
- **Deterministic demonstration** — controlled synthetic behavior requiring no external service.
- **Partially implemented** — useful behavior exists but one or more acceptance requirements remain unfinished.
- **Blocked** — cannot proceed without external authorization or infrastructure.
- **Not implemented** — no meaningful implementation exists.

## Platform and infrastructure

| Area | Classification | Evidence |
|---|---|---|
| Next.js application, route registry and build | Implemented and tested | Production build passes; route browser tests pass |
| Unit validation | Implemented and tested | 146 unit tests pass with the hosted-inference gate change |
| Playwright desktop/tablet/mobile/a11y validation | Implemented and tested | 169 browser tests |
| Shared credential-free project manifest | Implemented and tested | Project import/export unit and browser tests |
| Browser-local project persistence | Implemented and tested | Project store browser reload test |
| Runtime setup wizard | Implemented and tested | Demonstration/local/hosted status and connectivity UI |
| Vercel hosted provider inference | Blocked | Central server gate keeps provider calls disabled regardless of `AI_MODE` or configured credentials; authenticated access and durable shared usage/spending controls are not available |
| Local Ollama model inference | Implemented but live unverified | Runtime endpoint checks `/api/tags`; no local endpoint configured |
| Browser TensorFlow.js training | Implemented and tested | XOR training and export browser test |
| Transformer attention calculator | Implemented and tested | Browser rendering and unit-level calculations |
| Visual Agent Studio graph | Implemented and tested | Graph validation, editing and deterministic execution tests |
| Studio approval checkpoint | Demonstration-only | Graph-bound, single-use token checks are tested; any caller can self-issue a token, so this is not authenticated human approval |
| Official MCP protocol endpoint | Implemented and tested with synthetic tools | SDK server/client, fixed tool allowlist, tool listing and execution browser test |
| MCP approval checkpoint | Demonstration-only | Short-lived, single-use tokens are self-issued and do not authorize consequential actions |
| Server embedding endpoint | Blocked | Hosted inference gate prevents provider embedding calls; request returns unavailable |
| Browser embedding model | Not implemented | TensorFlow Universal Sentence Encoder dependency conflict blocked a compatible implementation |
| Live provider streaming | Blocked | Caller-selected models are rejected and all hosted execution is code-gated off pending verified authentication and durable shared usage/spending controls |

## Studios and laboratories

| Feature | Classification |
|---|---|
| Model Studio | Deterministic demonstration implemented and tested; hosted execution blocked |
| Agent Studio | Implemented and tested deterministically |
| RAG Studio | Partially implemented: deterministic path is tested; live endpoint is blocked and browser pretrained embeddings remain absent |
| MCP Studio | Implemented and tested with real SDK protocol and simulated fallback |
| Security Arena | Deterministic demonstration |
| Secure Code Studio | Deterministic demonstration |
| DevSecOps Studio | Deterministic demonstration |
| Incident Response Studio | Deterministic demonstration |
| Threat Intelligence Studio | Deterministic demonstration |
| Evaluation Studio | Implemented and tested deterministically |
| Secure Coding laboratory | Implemented and tested |
| Prompt Injection laboratory | Implemented and tested |
| Secure RAG laboratory | Partially implemented; route is planned and RAG Studio has the executable implementation |
| Agent Security laboratory | Implemented and tested |
| Phishing, threat detection, privacy, model evaluation and defensive labs | Planned or conceptual; not claimed as complete |
| Eight standard proposal laboratories | Demonstration and partially implemented: the standardized package is present, but each proposed module is not yet a separately executable, fully verified lab |
| Capstone Project Studio | Implemented as a manifest/milestone workspace; reference application not complete |

## Student, instructor and TA workflows

| Area | Classification |
|---|---|
| Browser-local student progress | Implemented and tested |
| TA command center | Implemented and tested |
| TA 10-hour work support | Implemented and tested locally |
| Instructor demo workspaces | Demonstration and partially implemented |
| Classroom presentation mode | Partially implemented |
| Student quick-start guide | Partially implemented; existing docs require Phase V runtime/template updates |
| Instructor/TA guides | Implemented at document level; live classroom readiness is unverified |
| Downloadable project templates | Partially implemented and browser-tested: ten README/project manifests can be downloaded, but clean-environment execution is not verified |

## Security and privacy

| Control | Classification |
|---|---|
| Server-only credential environment variables | Implemented |
| Cross-origin rejection | Implemented and tested |
| Rate limits | Implemented as process-local limits |
| Input and output validation | Implemented on supported APIs; not universal |
| Server MCP tool allowlist | Implemented for fixed synthetic tools; no external or consequential actions |
| Per-tool permission switches | Local demonstration policy; not a server-side user authorization boundary |
| Approval token replay protection | Implemented in process memory; process-local, self-issued and not durable |
| Private workspace authorization | Fail closed; not a real identity system |
| Browser-local project storage | Implemented; no cross-device or institutional protection |
| Credential-free export | Implemented and tested |
| Distributed abuse protection | Not implemented |
| Cross-user approval binding | Bound to IP and graph/action; no authenticated cross-user identity; approval APIs reject cross-origin requests |
| Live credentials, deployment and academic approval | Blocked |

## Remaining release gates

1. Implement server-verified caller authentication and durable shared rate/spending limits, then obtain provider credentials and spending approval before any live testing.
2. Obtain local Ollama or other approved local runtime infrastructure before live local testing.
3. Complete a reliable, compatible browser embedding model path or retain the documented server-only embedding option.
4. Complete and standardize all eight proposed course laboratories.
5. Complete the capstone reference implementation and clean-environment export test.
6. Complete instructor classroom presentation review.
7. Obtain instructor and maintainer approval before merge or production promotion.

The branch must not be described as complete while these items remain unverified or blocked.
