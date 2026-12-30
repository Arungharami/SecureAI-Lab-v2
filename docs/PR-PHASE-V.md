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
- Bounded API request-body reads and loopback-only Ollama connectivity checks

## Verification

- `npm run check`: pass; 145 unit tests; route types regenerated before TypeScript
- `npm run build`: pass
- `npm run test:e2e`: pass; 168 browser tests
- `npm run test:reliability`: three passes, 145 unit tests per pass
- `npm audit --omit=dev --audit-level=high`: passes the high-severity threshold; one moderate `minimatch` advisory is reported
- `git diff --check`: pass
- Gitleaks 8.30.1: zero findings in the follow-up staged diff, 38 history commits and rescanned source/docs/tests/config; 8 redacted `generic-api-key` heuristic matches remain only in ignored `.next` metadata from the earlier generated-artifact scan
- Browser-tested all ten template pairs (20 files); these are non-executable README/JSON manifests, not runnable packages
- Browser-tested desktop/mobile flows, a tablet viewport, academic disclaimer and oversized API rejection

## Explicitly not verified

- Live hosted provider inference
- Live embedding generation
- Local Ollama inference
- Full eight-lab course package (the package is proposed and not independently end-to-end verified)
- Complete capstone reference implementation
- Vercel preview runtime configuration and in-app browser validation (deployment requires Vercel SSO)
- Classroom use, instructor approval and production promotion
- Independently authenticated human approval; approval tokens are self-issued demonstration gates only

## GitHub and preview status

- Pushed model-selection fix commit: `0391a4c1173bc796b3f1a729ed61d156ce1adfd8`
- Draft PR: https://github.com/Arungharami/SecureAI-Lab-v2/pull/20
- CI run `52668517882`: lint/typecheck/unit/reliability/build/E2E, dependency audit and secret scan passed for the pushed fix. Vercel deployment and preview-comment checks also passed.
- Vercel deployed the preview successfully: https://secureai-lab-v2-git-feature-secu-9c1555-aruns-projects-ba93fc58.vercel.app
- The preview redirects to Vercel SSO. In-app workflows and deployed environment variables could not be verified. Confirm demonstration-only runtime configuration before sharing access.

## Runtime and deployment

- No runtime credentials are required for demonstration mode; `AI_MODE=simulated` is the default in the checked-in example.
- Keep live provider, embeddings and private workspace disabled in the Vercel preview.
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

Do not merge to `main`, create a release tag or promote production. Live inference stays disabled unless credentials, spending limits and durable abuse/approval controls are independently approved and verified. The streaming route uses only the server-configured `AI_MODEL` and rejects caller-supplied model IDs; the preview must remain in demonstration mode.
