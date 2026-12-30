# Known limitations

- This is an unreleased public-demonstration candidate; production publication and all unconfirmed academic decisions remain pending.
- Private authentication is a fail-closed placeholder. Browser-local data has no secure server persistence, cross-device synchronization or institutional record protection.
- Professor/student workflows use synthetic data. Planned laboratories and course features remain visibly marked Planned.
- Offline assistants are deterministic simulations. No paid provider, database or academic pilot is activated.
- Hosted model inference and server embeddings are code-gated off, regardless of configured credentials. The runtime setup wizard reports them as unavailable; the deterministic demonstration remains usable without hosted credentials.
- A compatible browser-pretrained embedding library is not included. Browser embeddings are not claimed until dependency compatibility and licensing are verified.
- The historical all-suites Vitest failure was reproduced and traced to a lower-case Windows drive letter loading Vitest twice; the npm test scripts normalize it. Invoking `npx vitest` directly from a lower-case `c:\` directory can still fail. See TESTING.md.
- Local development used Node 26.4 (npm warns about the `24.x` engine range); CI and Vercel use Node 24. Behaviour on Node 24 is verified only through CI and the Vercel build.
- The readiness tracker is browser-local. Clearing browser data erases it unless a backup was exported from Settings.
- Automated accessibility checks cover selected pages and cannot establish complete accessibility compliance or replace keyboard/screen-reader review.
- Lighthouse targets are goals, not results. Live measurements and a full responsive visual review must be explicitly recorded before being claimed complete.
- Vercel preview protection requires authorized access. Publicly distributing a protected URL does not make it accessible to everyone.
- CSP permits inline framework scripts/styles; see ADR-004. Rate limiting is process-local, not distributed. Hosted AI must remain disabled until server-verified authentication and durable shared abuse and spending controls are implemented and approved.
- Studio provider responses are buffered until complete for full-output PII redaction; live token-by-token streaming is unavailable.
- The preferred production hostname is not the currently assigned domain. Existing baseline production deployment predates this release work.
- On protected previews the Vercel feedback toolbar is blocked by the app's CSP and logs one console error. This is intentional; allowing it would mean adding `vercel.live` to the preview CSP.
- Live verification covered the preview, not production. Production still serves the baseline commit `04ce281`.
