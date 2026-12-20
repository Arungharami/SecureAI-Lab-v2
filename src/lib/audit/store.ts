import { z } from "zod";
import { createLocalStore, newId, useLocalStore } from "@/lib/local-store";

/**
 * Browser-local audit trail for the demonstration.
 * It records what happened in this browser only. It is not a server audit log
 * and carries no authority: real audit events require the private workspace.
 */
export const MAX_AUDIT_EVENTS = 500;

export const auditEventSchema = z.object({
  id: z.string(),
  at: z.iso.datetime({ offset: true }),
  area: z.enum(["settings", "ta", "professor-demo", "student", "data"]),
  action: z.string().max(120),
  detail: z.string().max(500).default(""),
});
export type AuditEvent = z.infer<typeof auditEventSchema>;

export const auditStateSchema = z.object({ version: z.literal(1), events: z.array(auditEventSchema).max(MAX_AUDIT_EVENTS) });
export type AuditState = z.infer<typeof auditStateSchema>;

export const auditStore = createLocalStore("secureai.audit.v1", auditStateSchema, () => ({ version: 1 as const, events: [] }));

export function appendEvent(events: AuditEvent[], event: AuditEvent): AuditEvent[] {
  return [event, ...events].slice(0, MAX_AUDIT_EVENTS);
}

/** Record an event. Never throws: auditing must not break the action being audited. */
export function logAudit(area: AuditEvent["area"], action: string, detail = "", now = new Date()): void {
  if (typeof window === "undefined") return;
  try {
    const event: AuditEvent = { id: newId("ev"), at: now.toISOString(), area, action: action.slice(0, 120), detail: detail.slice(0, 500) };
    auditStore.set((s) => ({ ...s, events: appendEvent(s.events, event) }));
  } catch {
    /* storage full or unavailable: ignore */
  }
}

export function useAuditState() {
  return useLocalStore(auditStore);
}
