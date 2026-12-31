# AI policy (platform)

This describes how the platform's assistants behave. The **course** AI policy is set by the instructor in Canvas and takes precedence.

## Assistants

| Assistant | Audience | Prompt version |
| --- | --- | --- |
| Professor Copilot | Instructor (demo) | `professor-copilot@1.0.0` |
| TA Copilot | Teaching assistant | `ta-copilot@1.0.0` |
| Socratic tutor | Students | `student-tutor@1.0.0` |

## Behaviour

- **Labelled**: assistant responses identify the deterministic offline simulation and cite the course knowledge they used. Hosted responses are unavailable in this release.
- **Grounded**: answers come from approved course knowledge (retrieval); out-of-scope questions are redirected.
- **No graded work**: the tutor gives hints and explanations; it refuses to write assignments, answer quiz or exam questions, or reveal solutions.
- **No grading**: no assistant assigns, predicts or submits grades.
- **Input protection**: personal data is redacted before every configured provider call; prompt-injection attempts are refused on the chat path.
- **Output protection**: chat output is checked for confidential prompt markers, images and HTML; Studio and RAG provider output is redacted for personal data before returning it.
- **Data**: messages are not stored. This release does not send conversation text to a hosted AI provider. Do not enter protected student records, private employment information or confidential course materials.

## Hosted inference availability

Hosted inference is deliberately disabled in code. Setting `AI_MODE=live` or configuring `AI_GATEWAY_API_KEY` does not enable provider calls. Before hosted access can be enabled, the deployment must provide server-verified caller authentication, durable shared rate and spending limits, and documented authorization. The process-local limiter is not a substitute for those controls.

Studio responses are buffered until complete so personal data can be redacted across the full output; token-by-token delivery is unavailable.
