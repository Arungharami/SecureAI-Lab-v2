interface McpApproval {
  ip: string;
  toolName: string;
  expiresAt: number;
}

const approvals = new Map<string, McpApproval>();

export function issueMcpApproval(ip: string, toolName: string) {
  const approvalId = crypto.randomUUID();
  approvals.set(approvalId, { ip, toolName, expiresAt: Date.now() + 5 * 60_000 });
  return approvalId;
}

export function consumeMcpApproval(ip: string, approvalId: string, toolName: string) {
  const record = approvals.get(approvalId);
  if (!record) return false;
  if (record.ip !== ip || record.toolName !== toolName || record.expiresAt < Date.now()) return false;
  approvals.delete(approvalId);
  return true;
}
