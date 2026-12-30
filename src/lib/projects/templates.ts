export interface ProjectTemplate {
  id: string;
  title: string;
  objective: string;
  syntheticDataset: string;
  securityControls: string[];
  source: string;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "course-knowledge",
    title: "Course Knowledge Assistant",
    objective: "Answer course questions only from approved synthetic references.",
    syntheticDataset: "Synthetic module notes with provenance.",
    securityControls: ["Approved corpus allowlist", "Citation output", "No graded-work completion"],
    source: "async function answer(query) { const approved = await retrieve(query); return approved.length ? cite(approved) : noMatch(); }",
  },
  {
    id: "research-paper",
    title: "Research Paper Assistant",
    objective: "Compare fictional paper summaries and report uncertainty.",
    syntheticDataset: "Synthetic abstracts and relevance labels.",
    securityControls: ["Source validation", "Uncertainty reporting", "Citation required"],
    source: "async function summarize(paper) { return { citedSummary: await groundedSummary(paper), uncertainty: true }; }",
  },
  {
    id: "secure-rag",
    title: "Secure RAG Assistant",
    objective: "Ground answers and block restricted or poisoned documents.",
    syntheticDataset: "Approved, restricted and poisoned document set.",
    securityControls: ["Authorization before retrieval", "Trusted-content checks", "Transparent no-match"],
    source: "function retrieve(query, role) { return corpus.filter(isApproved).filter(d => canRead(role, d)).rank(query); }",
  },
  {
    id: "policy-mcp-agent",
    title: "Policy-Aware MCP Agent",
    objective: "Execute only allowlisted MCP tools after policy checks.",
    syntheticDataset: "Synthetic tool arguments and approval cases.",
    securityControls: ["Tool allowlist", "Schema validation", "Human approval"],
    source: "async function callTool(request, policy) { validate(request); return policyAllows(request) ? execute(request) : deny(request); }",
  },
  {
    id: "secure-code-review",
    title: "Secure Code Reviewer",
    objective: "Review synthetic code and explain defensive fixes.",
    syntheticDataset: "Fictional vulnerable and fixed functions.",
    securityControls: ["No arbitrary code execution", "Line-level findings", "Human review"],
    source: "function review(source) { return analyzePatterns(source).map(formatFinding); }",
  },
  {
    id: "dependency-risk",
    title: "Dependency Risk Assistant",
    objective: "Explain synthetic dependency advisories and remediation priorities.",
    syntheticDataset: "Synthetic package and CVE records.",
    securityControls: ["Advisory provenance", "No deployable exploit", "Upgrade recommendation"],
    source: "function assess(dependency) { return { severity: dependency.severity, recommendation: 'upgrade after tests' }; }",
  },
  {
    id: "security-log",
    title: "Security Log Analysis Agent",
    objective: "Correlate synthetic authentication and application events.",
    syntheticDataset: "Fictional authentication and application logs.",
    securityControls: ["Synthetic IDs", "Evidence trail", "Uncertainty labels"],
    source: "function summarize(events) { return correlate(events).map(withEvidence); }",
  },
  {
    id: "incident-copilot",
    title: "Incident Response Copilot",
    objective: "Draft a human-reviewed incident report.",
    syntheticDataset: "Synthetic incident timeline and inventory.",
    securityControls: ["No automatic containment", "Human approval", "Evidence preservation"],
    source: "function draft(incident) { return { evidence: collect(incident), action: 'human review required' }; }",
  },
  {
    id: "devsecops-review",
    title: "DevSecOps Review Assistant",
    objective: "Review controlled pipeline configuration and release gates.",
    syntheticDataset: "Synthetic pipeline configurations.",
    securityControls: ["Approval gate", "Secret-scan requirement", "No real deployment"],
    source: "function review(pipeline) { return validateGates(pipeline).map(explain); }",
  },
  {
    id: "threat-intelligence",
    title: "Threat Intelligence Assistant",
    objective: "Produce defensive, sourced threat summaries.",
    syntheticDataset: "Fictional indicators and authorized reports.",
    securityControls: ["Source provenance", "Confidence labels", "No offensive campaign generation"],
    source: "function report(record) { return { indicators: extract(record), confidence: 'synthetic', defenses: recommend(record) }; }",
  },
];

export function buildTemplateReadme(template: ProjectTemplate) {
  return `# ${template.title}

## Purpose
${template.objective}

## Synthetic dataset
${template.syntheticDataset}

## Security controls
${template.securityControls.map((control) => `- ${control}`).join("\n")}

## Download contents and execution status
This download contains a README and JSON learning manifest. The source entry below is illustrative pseudocode, not an executable project; no package manifest, dependencies or automated test runner are included.

## Starter source
\`\`\`text
${template.source}
\`\`\`

## Environment
No provider credentials are included. These files are not a runnable demonstration and do not call an AI provider.

This template contains synthetic educational content. It is not a production service and must not receive real credentials or personal data.
`;
}
