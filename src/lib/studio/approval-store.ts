interface ApprovalRecord {
  ip: string;
  graphFingerprint: string;
  expiresAt: number;
}

const approvals = new Map<string, ApprovalRecord>();

export function issueApproval(ip: string, graph: unknown) {
  const approvalId = crypto.randomUUID();
  approvals.set(approvalId, {
    ip,
    graphFingerprint: JSON.stringify(graph),
    expiresAt: Date.now() + 5 * 60_000,
  });
  return approvalId;
}

export function consumeApproval(ip: string, approvalId: string, graph: unknown) {
  const record = approvals.get(approvalId);
  if (!record) return false;
  if (record.ip !== ip || record.expiresAt < Date.now()) return false;
  if (record.graphFingerprint !== JSON.stringify(graph)) return false;
  approvals.delete(approvalId);
  return true;
}
