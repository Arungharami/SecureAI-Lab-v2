import "server-only";
import { can, type Permission, type Role } from "./permissions";

/**
 * Server-side session guard. Denies by default.
 *
 * Authentication is not provisioned in this release (no identity provider or
 * database credentials). Until it is, every privileged request is refused.
 * Client-supplied hints (headers, cookies, query strings naming a role) are
 * ignored: roles come only from a verified server session.
 */

export interface Session {
  userId: string;
  role: Role;
}

export type AuthResult = { ok: true; session: Session } | { ok: false; status: 401 | 403 | 503; error: string };

export function authConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.PRIVATE_WORKSPACE_ENABLED === "true" && !!env.SUPABASE_URL && !!env.SUPABASE_ANON_KEY;
}

/** Verifies the request's session. Placeholder verifier returns null until auth is provisioned. */
async function verifySession(_req: Request): Promise<Session | null> {
  void _req;
  return null;
}

export async function requireSession(req: Request, permission: Permission, env: NodeJS.ProcessEnv = process.env): Promise<AuthResult> {
  if (!authConfigured(env)) {
    return { ok: false, status: 503, error: "Private workspace is disabled. Authentication is not configured." };
  }
  const session = await verifySession(req);
  if (!session) return { ok: false, status: 401, error: "Authentication required." };
  if (!can(session.role, permission)) return { ok: false, status: 403, error: "Insufficient permissions." };
  return { ok: true, session };
}
