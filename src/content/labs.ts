/** Laboratory catalogue. Status comes from the route registry. */
export interface LabInfo {
  slug: string;
  number: number;
  title: string;
  concept: string;
  plan: string[];
  module: number;
}

export const LABS: LabInfo[] = [
  { slug: "secure-coding", number: 1, title: "Secure Coding", module: 7, concept: "Compare unsafe and improved implementations of injection, XSS, path traversal and validation patterns.", plan: [] },
  { slug: "prompt-injection", number: 2, title: "Prompt Injection Defense", module: 5, concept: "Trusted instructions versus untrusted content, with layered defenses and measured attack success.", plan: [] },
  {
    slug: "rag-security", number: 3, title: "Secure RAG", module: 9,
    concept: "User query → retrieval → document trust validation → context construction → response.",
    plan: ["Synthetic corpus with approved, unapproved and poisoned documents", "Per-tenant access filtering before retrieval", "Evidence validation: answers must cite approved sources", "Before/after comparison of poisoned-document handling"],
  },
  { slug: "agent-security", number: 4, title: "AI Agent Security", module: 10, concept: "Tool permissions, approvals, audit events and least privilege for a simulated agent.", plan: [] },
  {
    slug: "phishing-detection", number: 5, title: "Phishing Detection", module: 8,
    concept: "Explainable classification of synthetic emails using urgency, credential-request and sender cues.",
    plan: ["Synthetic labeled email set", "Feature-level explanations for each decision", "Adjustable threshold with live precision, recall and F1", "False-positive analysis"],
  },
  {
    slug: "threat-detection", number: 6, title: "Threat Detection", module: 13,
    concept: "Classify synthetic security log events, detect anomalies and build an incident timeline.",
    plan: ["Synthetic authentication and access logs", "Rule-based and baseline anomaly detection", "Timeline builder mapped to ATT&CK tactics"],
  },
  {
    slug: "data-privacy", number: 7, title: "Data Privacy", module: 6,
    concept: "Synthetic personal data, minimization, redaction and leakage prevention at AI boundaries.",
    plan: ["Synthetic records generator", "Redaction rules versus model-based redaction comparison", "Leakage tests on prompts and outputs"],
  },
  {
    slug: "model-evaluation", number: 8, title: "AI Model Evaluation", module: 14,
    concept: "Accuracy, precision, recall, F1, latency, cost, robustness and safety, with measured versus hypothetical results clearly separated.",
    plan: ["Confusion-matrix playground", "Cost and latency calculator with stated assumptions", "Robustness perturbation tests on a toy classifier"],
  },
  {
    slug: "defensive-security", number: 9, title: "Defensive Security Challenge", module: 4,
    concept: "Isolated scenarios: identify weaknesses, evaluate risk and propose defenses.",
    plan: ["Scenario cards with architecture diagrams", "Risk scoring worksheet", "Reference solutions visible to staff only"],
  },
  {
    slug: "project-studio", number: 10, title: "Capstone Project Studio", module: 15,
    concept: "Proposal, problem statement, architecture, threat model, testing, evaluation, report and presentation.",
    plan: ["Guided templates for each project artifact", "Threat-model and test-plan builders", "Export to Markdown for submission through Canvas"],
  },
];
