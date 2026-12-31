# Privacy

SecureAI Lab v1.0.0 is designed so that it **does not collect personal data**.

## Stored in your browser only

`localStorage` keys on this origin:

| Key | Contents |
| --- | --- |
| `secureai.ta.v1` | TA tasks, time sessions, timer, report drafts, checklists, settings |
| `secureai.student.v1` | Pathway, quiz answers, lab runs, milestones |
| `secureai.professor-demo.v1` | Demo approvals, responsibility matrix, rubric |
| `secureai.audit.v1` | Local event log (settings, resets, exports, demo approvals) |
| `secureai.projects.v1` | Engineering projects, workflow graphs, model settings and synthetic experiment history |
| `secureai.theme`, `secureai.sidebar.collapsed` | UI preferences |
| `*.backup.<timestamp>` | Automatic copy of a corrupted value before reset |

You can export, import and reset this data in **Settings**. Clearing site data removes it.

## On the server

- No accounts, cookies for tracking, analytics scripts or advertising.
- AI chat messages are processed in memory to produce a reply and are not stored. Personal data patterns (email, phone, SSN, card numbers, student IDs) are redacted before processing.
- Hosted AI is code-gated off in this release; setting environment variables alone cannot send messages to a provider. If hosted inference is later enabled after authenticated access, durable shared usage controls and authorization are verified, redacted messages and retrieved course excerpts will be sent through the Vercel AI Gateway to the configured provider.
- Hosted RAG embedding requests are disabled in this release. If later enabled after authenticated access, durable shared usage controls and authorization are verified, requests will use the server-configured embedding provider; no credential or API key is exposed to browser code.
- Studio project files are stored in browser `localStorage`; exported project JSON excludes credentials and secret-like fields.
- The educational MCP endpoint executes only allowlisted synthetic tools and does not expose shell, filesystem or arbitrary network access.
- The hosting provider keeps standard request logs (for example IP address, path and status). The application does not log request bodies.

## Never collected

Student names, IDs, submissions, scores or grades; signed employment documents; private emails; personal identification information.

## Research

No data from this platform is used for research. Any future educational research involving students requires institutional and research-ethics review **before** data collection.

## FERPA note

Because the prototype does not store education records, it is not a system of record. Official records remain in Canvas and university systems.
