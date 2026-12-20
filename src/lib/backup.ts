import { z } from "zod";
import { professorStateSchema, type ProfessorState } from "@/lib/professor/store";
import { studentStateSchema, type StudentState } from "@/lib/student/store";
import { readinessStateSchema, type ReadinessState } from "@/lib/ta/readiness";
import { taStateSchema, type TaState } from "@/lib/ta/schema";

/**
 * Browser-local backup format. Backups are produced and restored entirely in the
 * browser; nothing is uploaded. Imports are untrusted input and are fully
 * schema-validated before anything is replaced.
 */
export const BACKUP_FORMAT = 1;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export const backupSchema = z.object({
  app: z.literal("secureai-lab"),
  format: z.literal(BACKUP_FORMAT),
  exportedAt: z.iso.datetime({ offset: true }),
  ta: taStateSchema,
  student: studentStateSchema.optional(),
  professorDemo: professorStateSchema.optional(),
  readiness: readinessStateSchema.optional(),
});
export type Backup = z.infer<typeof backupSchema>;

export function buildBackup(
  parts: { ta: TaState; student?: StudentState | null; professorDemo?: ProfessorState | null; readiness?: ReadinessState | null },
  now = new Date(),
): Backup {
  return {
    app: "secureai-lab",
    format: BACKUP_FORMAT,
    exportedAt: now.toISOString(),
    ta: parts.ta,
    ...(parts.student ? { student: parts.student } : {}),
    ...(parts.professorDemo ? { professorDemo: parts.professorDemo } : {}),
    ...(parts.readiness ? { readiness: parts.readiness } : {}),
  };
}

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

export function parseBackup(text: string): ParseResult {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return { ok: false, error: "File is larger than 2 MB." };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "File is not valid JSON." };
  }
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `Not a valid SecureAI Lab backup (${issue?.path.join(".") || "root"}: ${issue?.message ?? "invalid"}).` };
  }
  return { ok: true, backup: parsed.data };
}
