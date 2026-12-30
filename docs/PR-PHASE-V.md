# SecureAI Lab 3.0 RC1 — Interactive AI Security Engineering Studios and Spring 2027 Course Readiness

## Summary

This branch advances the independently developed SecureAI Lab supplementary platform toward Spring 2027 instructor review. It does not represent FAU approval, production release or a replacement for Canvas. It preserves the existing application and adds:

- Runtime setup and live-unavailability reporting
- Server-side hosted and embedding API endpoints
- Deterministic agent graph execution with self-issued demonstration approval gates (not authenticated human approval)
- TensorFlow.js neural-network training
- Transformer attention visualization
- Official MCP protocol execution
- Credential-free project persistence and export
- Fixed-dataset RAG metric calculations
- An eight-lab proposed course package, ten template manifests, an instructor guide and RC1 release evidence
- Server-side PII redaction for live Studio/RAG requests; Studio output is buffered for complete-response redaction
- Server-owned live model selection: client-supplied model IDs are rejected and execution traces report the configured model
- Hosted model and embedding execution is code-gated off until server-verified authentication and durable shared usage/spending controls are implemented and approved
- Bounded API request-body reads and loopback-only Ollama connectivity checks

## Verification

- `npm run check`: pass; 146 unit tests; route types regenerated before TypeScript
- `npm run build`: pass
- `npm run test:e2e`: pass; 169 browser tests, including hosted-inference availability
- `npm run test:reliability`: three passes, 146 unit tests per pass
- `npm audit --omit=dev --audit-level=high`: passes the high-severity threshold; one moderate `minimatch` advisory is reported
- `git diff --check`: pass
- Gitleaks is unavailable locally. The existing Gitleaks CI scan passed for security commit `69474d206c30f3eb3070872afb26f5384081ff08` in run `52673176504`; no findings were reported. Eight redacted heuristic matches from an earlier scan were confined to ignored `.next` metadata.
- Browser-tested all ten template pairs (20 files); these are non-executable README/JSON manifests, not runnable packages
- Browser-tested desktop/mobile flows, a tablet viewport, academic disclaimer and oversized API rejection

## Explicitly not verified

- Hosted provider integration interfaces (provider execution remains code-gated off)
- Live embedding generation
- Local Ollama inference
- Full eight-lab course package (the package is proposed and not independently end-to-end verified)
- Complete capstone reference implementation
- Vercel preview runtime configuration and in-app browser validation (deployment requires Vercel SSO)
- Classroom use, instructor approval and production promotion
- Independently authenticated human approval; approval tokens are self-issued demonstration gates only

## GitHub and preview status

- Pushed hosted-inference security fix commit: `69474d206c30f3eb3070872afb26f5384081ff08`
- Draft PR: https://github.com/Arungharami/SecureAI-Lab-v2/pull/20
- CI run `52673176504`: lint/typecheck/unit/reliability/build/E2E, dependency audit and Gitleaks secret scan passed. Vercel deployment and preview-comment checks also passed.
- Vercel deployed the preview successfully: https://secureai-lab-v2-git-feature-secu-9c1555-aruns-projects-ba93fc58.vercel.app
- The preview redirects to Vercel SSO. In-app workflows and deployed environment variables could not be verified. Confirm demonstration-only runtime configuration before sharing access.

## Runtime and deployment

- No runtime credentials are required for demonstration mode; `AI_MODE=simulated` is the default in the checked-in example.
- Keep hosted provider calls, hosted embeddings and private workspace disabled in the Vercel preview; setting server environment variables does not enable hosted execution.
- Use the existing protected `secureai-lab` Vercel project; do not create a duplicate or change production.
- Verify the deployment status and preview runtime mode before distributing the protected URL.
- Do not promote to production or merge this draft PR without separate approval.

## Documentation

- [RC1 final release report](RC1-FINAL-RELEASE-REPORT.md)
- [Instructor demonstration guide](INSTRUCTOR-DEMONSTRATION-GUIDE.md)
- [Release readiness matrix](RELEASE-READINESS-MATRIX.md)
- [Ollama runtime guide](OLLAMA-RUNTIME-GUIDE.md)
- [Known limitations](KNOWN-LIMITATIONS.md)

## Release guards

Do not merge to `main`, create a release tag or promote production. Hosted inference stays code-gated off until server-verified authentication and durable shared usage/spending controls are implemented and independently approved. The streaming route rejects caller-supplied model IDs; the preview must remain in demonstration mode.
