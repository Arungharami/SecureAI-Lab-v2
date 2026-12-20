"use client";

import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { APPROVAL_STATUSES } from "./approvals";

/**
 * Professor workspace DEMONSTRATION store. Synthetic, browser-only, separate
 * from the TA workspace. Actions here are never real academic approvals.
 */
const iso = z.iso.datetime({ offset: true });

export const approvalSchema = z.object({
  id: z.string(),
  title: z.string().min(3).max(160),
  kind: z.enum(["syllabus", "lab", "rubric", "material", "policy"]),
  status: z.enum(APPROVAL_STATUSES),
  submittedBy: z.string(),
  history: z.array(z.object({ at: iso, from: z.enum(APPROVAL_STATUSES), to: z.enum(APPROVAL_STATUSES), note: z.string(), actor: z.string() })),
});
export type Approval = z.infer<typeof approvalSchema>;

export const raciRowSchema = z.object({
  id: z.string(),
  activity: z.string().min(2).max(160),
  responsible: z.string().max(80),
  accountable: z.string().max(80),
  consulted: z.string().max(120),
  informed: z.string().max(120),
  approval: z.string().max(160),
  evidence: z.string().max(160),
  status: z.enum(["proposed", "confirmed"]),
});
export type RaciRow = z.infer<typeof raciRowSchema>;

export const professorStateSchema = z.object({
  version: z.literal(1),
  approvals: z.array(approvalSchema),
  delegations: z.array(
    z.object({
      id: z.string(),
      title: z.string().min(3).max(160),
      category: z.string(),
      due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      estimateMinutes: z.number().int().min(0).max(2400),
      status: z.enum(["sent", "acknowledged", "done"]),
      createdAt: iso,
    }),
  ),
  raci: z.array(raciRowSchema),
  decisions: z.array(z.object({ id: z.string(), date: z.string(), decision: z.string().min(3).max(500), context: z.string().max(1000), status: z.enum(["proposed", "decided", "superseded"]) })),
  objectives: z.array(z.object({ id: z.string(), text: z.string().min(3).max(300), status: z.enum(["proposed", "approved"]) })),
  rubric: z.object({
    title: z.string().max(160),
    levels: z.array(z.string().max(40)).min(2).max(5),
    criteria: z.array(z.object({ id: z.string(), name: z.string().max(120), weight: z.number().min(0).max(100), descriptors: z.array(z.string().max(400)) })),
  }),
});
export type ProfessorState = z.infer<typeof professorStateSchema>;

function seed(): ProfessorState {
  const now = new Date().toISOString();
  const ev = (from: Approval["status"], to: Approval["status"], actor: string, note = "") => ({ at: now, from, to, note, actor });
  const raci = (activity: string, responsible: string, accountable: string, consulted: string, informed: string, approval: string, evidence: string): RaciRow => ({
    id: activity.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    activity,
    responsible,
    accountable,
    consulted,
    informed,
    approval,
    evidence,
    status: "proposed",
  });
  return {
    version: 1,
    approvals: [
      { id: "ap-1", title: "Lab 02 Prompt Injection walkthrough", kind: "lab", status: "submitted", submittedBy: "TA (demo)", history: [ev("draft", "submitted", "TA (demo)")] },
      { id: "ap-2", title: "Proposed 16-module roadmap", kind: "syllabus", status: "draft", submittedBy: "TA (demo)", history: [] },
      { id: "ap-3", title: "Threat-model assignment rubric", kind: "rubric", status: "changes-requested", submittedBy: "TA (demo)", history: [ev("draft", "submitted", "TA (demo)"), ev("submitted", "changes-requested", "Professor (demo)", "Add a criterion for testing evidence.")] },
      { id: "ap-4", title: "Office-hours FAQ v1", kind: "material", status: "approved", submittedBy: "TA (demo)", history: [ev("draft", "submitted", "TA (demo)"), ev("submitted", "approved", "Professor (demo)")] },
      { id: "ap-5", title: "Responsible AI use guidance (proposed)", kind: "policy", status: "submitted", submittedBy: "TA (demo)", history: [ev("draft", "submitted", "TA (demo)")] },
    ],
    delegations: [],
    raci: [
      raci("Official syllabus", "Professor", "Professor", "TA", "Students", "Professor", "Published syllabus in Canvas"),
      raci("Course objectives", "Professor", "Professor", "TA", "Students", "Professor", "Syllabus"),
      raci("Assessment design", "Professor", "Professor", "TA", "Students", "Professor", "Assessment documents"),
      raci("Academic policy (incl. AI use)", "Professor", "Professor", "TA", "Students", "Professor", "Syllabus policy section"),
      raci("Final grading decisions", "Professor", "Professor", "TA", "Students", "Professor", "Canvas gradebook"),
      raci("Academic integrity decisions", "Professor", "Professor", "—", "Student concerned", "Professor / university process", "Case record (outside this app)"),
      raci("Delegated grading support", "TA", "Professor", "Professor", "Students", "Professor-approved rubric", "Review queue, feedback samples"),
      raci("Laboratory preparation", "TA", "Professor", "Professor", "Students", "Professor before release", "Lab readiness checklist"),
      raci("Office hours", "TA", "Professor", "—", "Students", "Schedule confirmed by professor", "Anonymous topic summary"),
      raci("Technical support", "TA", "Professor", "—", "Students", "None", "Troubleshooting guides"),
      raci("Weekly reporting", "TA", "Professor", "—", "Professor", "Professor review", "Reviewed weekly report"),
      raci("Learning and assignment completion", "Students", "Students", "TA, Professor", "—", "None", "Canvas submissions"),
      raci("Laboratory participation", "Students", "Students", "TA", "Professor", "None", "Lab reflections"),
      raci("Academic integrity (own work)", "Students", "Students", "Professor", "—", "None", "Signed policy acknowledgement"),
      raci("Project documentation", "Students", "Students", "TA", "Professor", "Professor (milestones)", "Project repository and report"),
    ],
    decisions: [
      { id: "d-1", date: now.slice(0, 10), decision: "Use synthetic data only in all public labs.", context: "Demo decision illustrating the register. Not an actual professor decision.", status: "proposed" },
    ],
    objectives: [
      { id: "o-1", text: "Apply threat modeling to AI-enabled systems.", status: "proposed" },
      { id: "o-2", text: "Design and evaluate defenses against prompt injection and unsafe tool use.", status: "proposed" },
      { id: "o-3", text: "Use AI tools responsibly in secure software development.", status: "proposed" },
      { id: "o-4", text: "Conduct and report reproducible security evaluations.", status: "proposed" },
    ],
    rubric: {
      title: "Threat model assignment (draft)",
      levels: ["Exemplary", "Proficient", "Developing", "Beginning"],
      criteria: [
        { id: "c-1", name: "Threat identification", weight: 30, descriptors: ["Comprehensive, prioritized STRIDE analysis", "Most relevant threats identified", "Some threats, gaps in coverage", "Few or incorrect threats"] },
        { id: "c-2", name: "Mitigations", weight: 30, descriptors: ["Specific, layered, justified", "Relevant and mostly specific", "Generic", "Missing or inappropriate"] },
        { id: "c-3", name: "Testing evidence", weight: 25, descriptors: ["Tests demonstrate every control", "Most controls tested", "Partial testing", "No evidence"] },
        { id: "c-4", name: "Communication", weight: 15, descriptors: ["Clear, concise, well structured", "Clear", "Understandable with effort", "Hard to follow"] },
      ],
    },
  };
}

export const professorStore = createLocalStore("secureai.professor-demo.v1", professorStateSchema, seed);

export function useProfessorState() {
  return useLocalStore(professorStore);
}

export function resetProfessorDemo() {
  professorStore.reset();
}
