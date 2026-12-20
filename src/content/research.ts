/**
 * Curated research and reference library.
 *
 * Rules:
 * - Only real, publicly available resources. No fabricated papers, DOIs or dates.
 * - A DOI is included only where it was verified or is the publisher's
 *   canonical identifier. Otherwise the stable arXiv ID or official URL is used.
 * - Users should still confirm citation details with the publisher before
 *   citing in academic work; the UI says so.
 */

export const RESEARCH_TOPICS = [
  "Generative AI security",
  "LLM application security",
  "AI agent security",
  "Secure RAG",
  "Prompt injection defense",
  "Adversarial machine learning",
  "AI-assisted cybersecurity",
  "Software security engineering",
  "Threat modeling",
  "Responsible AI",
] as const;
export type ResearchTopic = (typeof RESEARCH_TOPICS)[number];

export interface ResearchResource {
  id: string;
  title: string;
  authors: string;
  year: number;
  publisher: string;
  kind: "framework" | "standard" | "guidance" | "paper" | "book" | "knowledge-base";
  url: string;
  doi?: string;
  arxiv?: string;
  topics: ResearchTopic[];
  summary: string;
}

export const RESOURCES: ResearchResource[] = [
  {
    id: "owasp-llm-top10",
    title: "OWASP Top 10 for Large Language Model Applications",
    authors: "OWASP GenAI Security Project",
    year: 2025,
    publisher: "OWASP Foundation",
    kind: "guidance",
    url: "https://genai.owasp.org/llm-top-10/",
    topics: ["LLM application security", "Prompt injection defense", "Generative AI security", "AI agent security", "Secure RAG"],
    summary: "Community-ranked list of the most critical risks in LLM applications, including prompt injection, sensitive information disclosure and excessive agency.",
  },
  {
    id: "owasp-cheatsheets",
    title: "OWASP Cheat Sheet Series",
    authors: "OWASP Foundation",
    year: 2025,
    publisher: "OWASP Foundation",
    kind: "guidance",
    url: "https://cheatsheetseries.owasp.org/",
    topics: ["Software security engineering"],
    summary: "Concise, practical guidance on input validation, injection prevention, secrets management and more.",
  },
  {
    id: "owasp-asvs",
    title: "OWASP Application Security Verification Standard (ASVS)",
    authors: "OWASP Foundation",
    year: 2025,
    publisher: "OWASP Foundation",
    kind: "standard",
    url: "https://owasp.org/www-project-application-security-verification-standard/",
    topics: ["Software security engineering"],
    summary: "A framework of security requirements for designing, building and testing web applications.",
  },
  {
    id: "nist-ai-rmf",
    title: "Artificial Intelligence Risk Management Framework (AI RMF 1.0)",
    authors: "National Institute of Standards and Technology",
    year: 2023,
    publisher: "NIST (NIST AI 100-1)",
    kind: "framework",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    doi: "10.6028/NIST.AI.100-1",
    topics: ["Responsible AI", "Generative AI security"],
    summary: "Voluntary framework organized around Govern, Map, Measure and Manage for managing AI risks.",
  },
  {
    id: "nist-ai-600-1",
    title: "Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile",
    authors: "National Institute of Standards and Technology",
    year: 2024,
    publisher: "NIST (NIST AI 600-1)",
    kind: "framework",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    doi: "10.6028/NIST.AI.600-1",
    topics: ["Generative AI security", "Responsible AI"],
    summary: "Companion profile to the AI RMF describing risks unique to or exacerbated by generative AI, with suggested actions.",
  },
  {
    id: "nist-aml-taxonomy",
    title: "Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations",
    authors: "A. Vassilev, A. Oprea, A. Fordyce, H. Anderson, X. Davies, M. Hamin",
    year: 2025,
    publisher: "NIST (NIST AI 100-2e2025)",
    kind: "standard",
    url: "https://csrc.nist.gov/pubs/ai/100/2/e2025/final",
    doi: "10.6028/NIST.AI.100-2e2025",
    topics: ["Adversarial machine learning", "Generative AI security", "Prompt injection defense"],
    summary: "Taxonomy of attacks on predictive and generative AI systems by lifecycle stage, attacker goals, capabilities and knowledge.",
  },
  {
    id: "nist-ssdf",
    title: "Secure Software Development Framework (SSDF) Version 1.1",
    authors: "M. Souppaya, K. Scarfone, D. Dodson",
    year: 2022,
    publisher: "NIST (SP 800-218)",
    kind: "framework",
    url: "https://csrc.nist.gov/pubs/sp/800/218/final",
    doi: "10.6028/NIST.SP.800-218",
    topics: ["Software security engineering"],
    summary: "High-level secure development practices that can be integrated into any software development lifecycle.",
  },
  {
    id: "nist-csf",
    title: "The NIST Cybersecurity Framework (CSF) 2.0",
    authors: "National Institute of Standards and Technology",
    year: 2024,
    publisher: "NIST (CSWP 29)",
    kind: "framework",
    url: "https://www.nist.gov/cyberframework",
    doi: "10.6028/NIST.CSWP.29",
    topics: ["AI-assisted cybersecurity"],
    summary: "Outcomes-based framework organized into Govern, Identify, Protect, Detect, Respond and Recover.",
  },
  {
    id: "mitre-atlas",
    title: "MITRE ATLAS (Adversarial Threat Landscape for Artificial-Intelligence Systems)",
    authors: "The MITRE Corporation",
    year: 2025,
    publisher: "MITRE",
    kind: "knowledge-base",
    url: "https://atlas.mitre.org/",
    topics: ["Adversarial machine learning", "Threat modeling", "Generative AI security"],
    summary: "Knowledge base of adversary tactics and techniques against AI-enabled systems, modeled after ATT&CK.",
  },
  {
    id: "mitre-attack",
    title: "MITRE ATT&CK",
    authors: "The MITRE Corporation",
    year: 2025,
    publisher: "MITRE",
    kind: "knowledge-base",
    url: "https://attack.mitre.org/",
    topics: ["AI-assisted cybersecurity", "Threat modeling"],
    summary: "Globally accessible knowledge base of adversary tactics and techniques based on real-world observations.",
  },
  {
    id: "cisa-secure-by-design",
    title: "Secure by Design",
    authors: "Cybersecurity and Infrastructure Security Agency",
    year: 2024,
    publisher: "CISA",
    kind: "guidance",
    url: "https://www.cisa.gov/securebydesign",
    topics: ["Software security engineering", "Responsible AI"],
    summary: "Principles urging technology manufacturers to take ownership of customer security outcomes and ship secure defaults.",
  },
  {
    id: "cisa-secure-ai-guidelines",
    title: "Guidelines for Secure AI System Development",
    authors: "CISA, UK NCSC and international partners",
    year: 2023,
    publisher: "CISA / NCSC",
    kind: "guidance",
    url: "https://www.cisa.gov/resources-tools/resources/guidelines-secure-ai-system-development",
    topics: ["Generative AI security", "Software security engineering"],
    summary: "Guidance across secure design, development, deployment and operation of AI systems.",
  },
  {
    id: "greshake-indirect",
    title: "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection",
    authors: "K. Greshake, S. Abdelnabi, S. Mishra, C. Endres, T. Holz, M. Fritz",
    year: 2023,
    publisher: "arXiv preprint",
    kind: "paper",
    url: "https://arxiv.org/abs/2302.12173",
    arxiv: "2302.12173",
    topics: ["Prompt injection defense", "LLM application security"],
    summary: "Introduces indirect prompt injection, where instructions planted in retrieved content compromise LLM-integrated applications.",
  },
  {
    id: "perez-ignore-previous",
    title: "Ignore Previous Prompt: Attack Techniques For Language Models",
    authors: "F. Perez, I. Ribeiro",
    year: 2022,
    publisher: "arXiv preprint",
    kind: "paper",
    url: "https://arxiv.org/abs/2211.09527",
    arxiv: "2211.09527",
    topics: ["Prompt injection defense"],
    summary: "Early systematic study of goal hijacking and prompt leaking attacks against instruction-following models.",
  },
  {
    id: "pearce-copilot",
    title: "Asleep at the Keyboard? Assessing the Security of GitHub Copilot's Code Contributions",
    authors: "H. Pearce, B. Ahmad, B. Tan, B. Dolan-Gavitt, R. Karri",
    year: 2022,
    publisher: "IEEE Symposium on Security and Privacy (arXiv version cited)",
    kind: "paper",
    url: "https://arxiv.org/abs/2108.09293",
    arxiv: "2108.09293",
    topics: ["Software security engineering", "AI-assisted cybersecurity"],
    summary: "Evaluates code suggestions across 89 CWE-oriented scenarios and finds a substantial share of generated programs vulnerable.",
  },
  {
    id: "lewis-rag",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    authors: "P. Lewis, E. Perez, A. Piktus, et al.",
    year: 2020,
    publisher: "NeurIPS 2020 (arXiv version cited)",
    kind: "paper",
    url: "https://arxiv.org/abs/2005.11401",
    arxiv: "2005.11401",
    topics: ["Secure RAG"],
    summary: "Introduces retrieval-augmented generation, combining a parametric generator with a non-parametric document index.",
  },
  {
    id: "yao-react",
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    authors: "S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. Narasimhan, Y. Cao",
    year: 2022,
    publisher: "arXiv preprint (ICLR 2023)",
    kind: "paper",
    url: "https://arxiv.org/abs/2210.03629",
    arxiv: "2210.03629",
    topics: ["AI agent security"],
    summary: "Interleaves reasoning traces with tool actions; a foundation for many agent designs whose tool use must be secured.",
  },
  {
    id: "zou-universal",
    title: "Universal and Transferable Adversarial Attacks on Aligned Language Models",
    authors: "A. Zou, Z. Wang, N. Carlini, M. Nasr, J. Z. Kolter, M. Fredrikson",
    year: 2023,
    publisher: "arXiv preprint",
    kind: "paper",
    url: "https://arxiv.org/abs/2307.15043",
    arxiv: "2307.15043",
    topics: ["Adversarial machine learning", "Generative AI security"],
    summary: "Shows automatically generated adversarial suffixes can bypass alignment safeguards and transfer across models.",
  },
  {
    id: "goodfellow-adversarial",
    title: "Explaining and Harnessing Adversarial Examples",
    authors: "I. J. Goodfellow, J. Shlens, C. Szegedy",
    year: 2015,
    publisher: "ICLR 2015 (arXiv version cited)",
    kind: "paper",
    url: "https://arxiv.org/abs/1412.6572",
    arxiv: "1412.6572",
    topics: ["Adversarial machine learning"],
    summary: "Argues adversarial vulnerability stems from model linearity and introduces the fast gradient sign method.",
  },
  {
    id: "carlini-wagner",
    title: "Towards Evaluating the Robustness of Neural Networks",
    authors: "N. Carlini, D. Wagner",
    year: 2017,
    publisher: "IEEE Symposium on Security and Privacy",
    kind: "paper",
    url: "https://arxiv.org/abs/1608.04644",
    doi: "10.1109/SP.2017.49",
    arxiv: "1608.04644",
    topics: ["Adversarial machine learning"],
    summary: "Introduces strong optimization-based attacks that defeated defensive distillation and set a robustness evaluation baseline.",
  },
  {
    id: "shostack-threat-modeling",
    title: "Threat Modeling: Designing for Security",
    authors: "A. Shostack",
    year: 2014,
    publisher: "Wiley",
    kind: "book",
    url: "https://shostack.org/books/threat-modeling-book",
    topics: ["Threat modeling"],
    summary: "Practical guide to threat modeling, including STRIDE and data-flow diagrams.",
  },
];

export function resourceById(id: string): ResearchResource | undefined {
  return RESOURCES.find((r) => r.id === id);
}

/** BibTeX entry built only from stored, real metadata. */
export function toBibtex(r: ResearchResource): string {
  const type = r.kind === "paper" ? "article" : r.kind === "book" ? "book" : "misc";
  const esc = (s: string) => s.replace(/[{}\\]/g, "");
  const fields: [string, string | undefined][] = [
    ["title", esc(r.title)],
    ["author", esc(r.authors.replace(/, et al\.$/, " and others").replace(/, /g, " and "))],
    ["year", String(r.year)],
    [type === "article" ? "journal" : "publisher", esc(r.publisher)],
    ["doi", r.doi],
    ["eprint", r.arxiv],
    ["url", r.url],
  ];
  const body = fields
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(",\n");
  return `@${type}{${r.id.replace(/[^a-z0-9]/gi, "")}${r.year},\n${body}\n}`;
}

/** Plain APA-like reference string. */
export function toCitation(r: ResearchResource): string {
  const id = r.doi ? ` https://doi.org/${r.doi}` : ` ${r.url}`;
  return `${r.authors} (${r.year}). ${r.title}. ${r.publisher}.${id}`;
}
