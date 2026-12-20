import { MODULES } from "@/content/curriculum";
import { RESOURCES } from "@/content/research";

/**
 * Approved course knowledge for retrieval.
 *
 * Built only from content in this repository (the proposed curriculum,
 * curated references and operational guides). No student data, no private
 * communications, no confidential solutions. Every passage carries a source
 * so assistants can cite evidence.
 */

export interface KnowledgeDoc {
  id: string;
  title: string;
  source: string;
  href: string;
  text: string;
  /** Who may retrieve it. Confidential material is never indexed at all. */
  audience: ("student" | "ta" | "professor")[];
}

const ALL: KnowledgeDoc["audience"] = ["student", "ta", "professor"];
const STAFF: KnowledgeDoc["audience"] = ["ta", "professor"];

const GUIDES: KnowledgeDoc[] = [
  {
    id: "guide-env",
    title: "Troubleshooting Python environments",
    source: "TA troubleshooting guide",
    href: "/ta/student-support",
    audience: ALL,
    text: "Create a virtual environment with python -m venv .venv, activate it, then install from a pinned requirements file. If imports fail, confirm the interpreter in your editor matches the environment. Never install packages globally with sudo. Record the Python version for reproducibility.",
  },
  {
    id: "guide-keys",
    title: "Handling API keys safely",
    source: "TA troubleshooting guide",
    href: "/ta/student-support",
    audience: ALL,
    text: "Store API keys in environment variables loaded from a .env file listed in .gitignore. Commit only a .env.example with placeholder values. If a key is committed, revoke and rotate it immediately; deleting the commit is not enough because history and forks keep it.",
  },
  {
    id: "guide-ai-policy",
    title: "Responsible AI use in coursework (proposed)",
    source: "Proposed AI policy (pending professor approval)",
    href: "/student/resources",
    audience: ALL,
    text: "The professor's syllabus defines acceptable AI use. The proposed default: AI may explain concepts, give hints and review your reasoning, but you must write your own graded work, cite AI assistance where required, and never submit AI output as your own. The tutor will not produce answers to graded assignments.",
  },
  {
    id: "guide-ta-week",
    title: "Planning a 10-hour TA week",
    source: "TA handbook",
    href: "/ta/resources",
    audience: STAFF,
    text: "Start the week by reviewing professor instructions and deadlines. Block time per category: grading 3h, office hours 2h, lab preparation 2h, professor communication 1h, resources 1h, reporting 1h. Track actual time with the timer. At 80% of the allocation, re-plan; at 100%, check with the professor before taking more work. Draft the weekly report on the last working day.",
  },
  {
    id: "guide-feedback",
    title: "Writing consistent feedback",
    source: "TA handbook",
    href: "/ta/grading",
    audience: STAFF,
    text: "Anchor every comment to a rubric criterion. State what was done well, what is missing, and one concrete next step. Use the shared common-error categories so feedback is consistent across graders. Escalate anything involving academic integrity or grade disputes to the professor; the TA does not decide those.",
  },
  {
    id: "guide-office-hours",
    title: "Preparing office hours",
    source: "TA handbook",
    href: "/ta/office-hours",
    audience: STAFF,
    text: "Before office hours, review recent support topics, upcoming deadlines and known lab issues. Prepare short worked examples that do not reveal graded solutions. Afterwards, record anonymous topic counts only, never student names, and create follow-up tasks for recurring problems.",
  },
  {
    id: "guide-lesson",
    title: "Structuring a lesson plan",
    source: "Teaching guide",
    href: "/professor/planning",
    audience: ["professor"],
    text: "A lesson plan states measurable objectives, prior knowledge, a short concept segment, a demonstration, an active exercise, a knowledge check and a reflection prompt. Align each activity to an objective and each assessment to the activities.",
  },
  {
    id: "guide-rubric",
    title: "Designing rubrics",
    source: "Teaching guide",
    href: "/professor/rubrics",
    audience: STAFF,
    text: "Good rubrics use a small number of criteria tied to objectives, observable performance levels, and descriptors that distinguish adjacent levels. Calibrate with sample work before grading and record any changes approved by the professor.",
  },
];

function moduleDocs(): KnowledgeDoc[] {
  return MODULES.map((mod) => ({
    id: `module-${mod.number}`,
    title: `Module ${String(mod.number).padStart(2, "0")}: ${mod.title}`,
    source: "Proposed curriculum (pending professor approval)",
    href: `/student/modules#${mod.slug}`,
    audience: ALL,
    text: [mod.summary, ...mod.objectives, ...mod.concepts.map((c) => `${c.term}: ${c.explanation}`)].join(" "),
  }));
}

function resourceDocs(): KnowledgeDoc[] {
  return RESOURCES.map((r) => ({
    id: `ref-${r.id}`,
    title: r.title,
    source: `${r.publisher}, ${r.year}`,
    href: r.url,
    audience: ALL,
    text: `${r.title}. ${r.summary} Topics: ${r.topics.join(", ")}.`,
  }));
}

export const KNOWLEDGE: KnowledgeDoc[] = [...GUIDES, ...moduleDocs(), ...resourceDocs()];

const STOP = new Set(
  "a an and are as at be by can do does for from how i in is it me my of on or should the this to use what when where which who why with you your about into".split(" "),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => t.replace(/(ing|ed|es|s)$/, ""));
}

export interface Retrieved {
  doc: KnowledgeDoc;
  score: number;
}

/** BM25-style lexical retrieval over approved documents visible to `audience`. */
export function retrieve(query: string, audience: "student" | "ta" | "professor", k = 3): Retrieved[] {
  const q = [...new Set(tokenize(query))];
  if (q.length === 0) return [];
  const docs = KNOWLEDGE.filter((d) => d.audience.includes(audience));
  const tokenized = docs.map((d) => tokenize(`${d.title} ${d.title} ${d.text}`));
  const avg = tokenized.reduce((a, t) => a + t.length, 0) / Math.max(1, tokenized.length);
  const df = new Map<string, number>();
  for (const toks of tokenized) for (const t of new Set(toks)) df.set(t, (df.get(t) ?? 0) + 1);
  const N = docs.length;
  const k1 = 1.4;
  const b = 0.75;
  return docs
    .map((doc, i) => {
      const toks = tokenized[i];
      let score = 0;
      for (const term of q) {
        const f = toks.filter((t) => t === term).length;
        if (!f) continue;
        const idf = Math.log(1 + (N - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5));
        score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks.length) / avg)));
      }
      return { doc, score };
    })
    .filter((r) => r.score > 0.5)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);
}
