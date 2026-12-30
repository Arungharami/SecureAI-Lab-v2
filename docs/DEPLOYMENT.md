# Deployment

Use the existing Vercel project `secureai-lab`, repository `Arungharami/SecureAI-Lab`. The assigned domain is `secureai-lab-iota.vercel.app`; the preferred domain is not assigned. See [deployment report](VERCEL-DEPLOYMENT-REPORT.md).

Application root: repository root. Framework: Next.js. Node: 24.x. Install: `npm ci`. Build: `npm run build`. No output override or paid services required.

Preview source: `feature/secureai-studio-v3` and its pull-request updates. The existing `secureai-lab` Vercel project creates previews through its Git integration; do not create a duplicate project. No environment variables are required for the demo: synthetic data and simulated AI are defaults. Keep private workspace and academic pilot disabled. Production and development credentials must remain separate; no secrets may use `NEXT_PUBLIC_`.

Production is pending approval. `vercel.json` disables Git deployments for main; the project ignored-build command skips main and automatic custom-domain assignment is disabled. Preserve Vercel authentication protection. See [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration).

Before release corrections, run `npm run check`, `npm run test:reliability`, `npm run build` and `npm run test:e2e`. Wait for CI and READY on the exact SHA. Set `E2E_BASE_URL` for remote QA; never commit authentication state or secret-bearing traces.

Follow [Production readiness](PRODUCTION-READINESS.md) for approval, staged production verification, promotion, rollback and monitoring. Tag v1.0.0 only after an approved verified production release. No merge or promotion is authorized by preview approval.
