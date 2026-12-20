/**
 * Approval lifecycle:
 * Draft -> Submitted for Review -> (Changes Requested -> Submitted) -> Approved -> Published -> Archived.
 * Pure functions; the demo UI and future server code share them.
 */
export const APPROVAL_STATUSES = ["draft", "submitted", "changes-requested", "approved", "published", "archived"] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const APPROVAL_LABELS: Record<ApprovalStatus, string> = {
  draft: "Draft",
  submitted: "Submitted for review",
  "changes-requested": "Changes requested",
  approved: "Approved",
  published: "Published",
  archived: "Archived",
};

const TRANSITIONS: Record<ApprovalStatus, ApprovalStatus[]> = {
  draft: ["submitted", "archived"],
  submitted: ["changes-requested", "approved"],
  "changes-requested": ["submitted", "archived"],
  approved: ["published", "archived"],
  published: ["archived"],
  archived: [],
};

/** Transitions that represent an academic decision and require the reviewer role. */
export const REVIEWER_ONLY: ApprovalStatus[] = ["changes-requested", "approved", "published"];

export function nextStatuses(status: ApprovalStatus): ApprovalStatus[] {
  return TRANSITIONS[status];
}

export interface ApprovalHistoryEntry {
  at: string;
  from: ApprovalStatus;
  to: ApprovalStatus;
  note: string;
  actor: string;
}

export function transitionApproval<T extends { status: ApprovalStatus; history: ApprovalHistoryEntry[] }>(
  item: T,
  to: ApprovalStatus,
  actor: { label: string; isReviewer: boolean },
  note = "",
  now = new Date(),
): T {
  if (!TRANSITIONS[item.status].includes(to)) throw new Error(`Cannot move from ${APPROVAL_LABELS[item.status]} to ${APPROVAL_LABELS[to]}.`);
  if (REVIEWER_ONLY.includes(to) && !actor.isReviewer) throw new Error("Only the reviewing academic authority can make this decision.");
  if (to === "changes-requested" && note.trim().length < 3) throw new Error("Explain what needs to change.");
  return { ...item, status: to, history: [...item.history, { at: now.toISOString(), from: item.status, to, note: note.trim(), actor: actor.label }] };
}
