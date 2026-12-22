/** Optional learning aids, not official course requirements. The video collections
 * are linked to their publishers rather than embedding third-party tracking. */
const OWASP = "https://genai.owasp.org/learning-video/";
export const STUDY_RESOURCES = [
  ["Identify the boundaries of a toy AI assistant and explain the CIA triad.", "LLM security foundations"],
  ["Create a reproducible local project with placeholder credentials only.", "Python and development setup"],
  ["Justify three secure-by-design controls in a toy architecture.", "Secure AI adoption"],
  ["Draw a trust-boundary diagram and prioritize one risk per boundary.", "Threat modeling and defense"],
  ["Compare two defensive configurations in the prompt-injection simulator.", "LLM security and prompt injection"],
  ["Write a data-minimization and output-validation checklist.", "Governance and privacy"],
  ["Run the secure coding lab and explain the defensive changes.", "Secure development"],
  ["Explain a synthetic phishing classification and its uncertainty.", "Defensive AI adoption"],
  ["Review retrieval access and evidence validation in a toy RAG system.", "Secure AI adoption and LLM security"],
  ["Document a least-privilege agent policy and its approval gates.", "Agentic security"],
  ["Explain robustness evaluation with a bounded, synthetic example.", "AI model risk and evaluation"],
  ["Outline checks for training-data integrity and model reliability.", "AI governance and risk"],
  ["Build a synthetic incident timeline with evidence and confidence levels.", "Threat defense"],
  ["Draft evaluation metrics, limitations and a reproducible test protocol.", "Secure AI evaluation and governance"],
  ["Complete a proposed capstone architecture and test plan.", "Secure AI adoption"],
  ["Summarize evidence, limitations and next steps in a practice presentation.", "Governance and responsible AI"],
].map(([milestone, focus], i) => ({
  milestone, focus,
  url: i === 1 ? "https://learn.microsoft.com/en-us/shows/visual-studio-code/getting-started-with-python-in-vs-code-official-video" : OWASP,
  publisher: i === 1 ? "Microsoft Learn — Getting started with Python in VS Code" : "OWASP GenAI Security — video and training library",
}));
