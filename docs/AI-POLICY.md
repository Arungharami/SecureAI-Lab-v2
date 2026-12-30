# AI policy (platform)

This describes how the platform's assistants behave. The **course** AI policy is set by the instructor in Canvas and takes precedence.

## Assistants

| Assistant | Audience | Prompt version |
| --- | --- | --- |
| Professor Copilot | Instructor (demo) | `professor-copilot@1.0.0` |
| TA Copilot | Teaching assistant | `ta-copilot@1.0.0` |
| Socratic tutor | Students | `student-tutor@1.0.0` |

## Behaviour

- **Labelled**: every response states `Simulated response (offline)` or live mode, and cites the course knowledge it used.
- **Grounded**: answers come from approved course knowledge (retrieval); out-of-scope questions are redirected.
- **No graded work**: the tutor gives hints and explanations; it refuses to write assignments, answer quiz or exam questions, or reveal solutions.
- **No grading**: no assistant assigns, predicts or submits grades.
- **Input protection**: personal data is redacted before every configured provider call; prompt-injection attempts are refused on the chat path.
- **Output protection**: chat output is checked for confidential prompt markers, images and HTML; Studio and RAG provider output is redacted for personal data before returning it.
- **Data**: messages are not stored. In live mode, redacted text goes through the Vercel AI Gateway to the configured provider. Do not enter protected student records, private employment information or confidential course materials.

## Enabling live mode

Set `AI_MODE=live` and `AI_GATEWAY_API_KEY` in the Vercel project's server environment, then:

1. Review the threat model's denial-of-service row.
2. Configure firewall rate limits.
3. Record the change in the approval register.

Studio responses are buffered until complete so personal data can be redacted across the full output; token-by-token delivery is unavailable.
