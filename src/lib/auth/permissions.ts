/**
 * Role-based permission model.
 *
 * Demo roles exist only in the public demonstration and grant nothing on the
 * server. Real roles require an authenticated, server-verified session
 * (Private TA Workspace or the Authorized Academic Pilot, both disabled now).
 */

export const ROLES = ["public", "demo-student", "demo-ta", "demo-professor", "ta", "professor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "demo:use",
  "labs:run",
  "workspace:read",
  "workspace:write",
  "reports:submit",
  "approvals:decide",
  "grades:finalize",
  "audit:read",
  "settings:admin",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_LABELS: Record<Permission, string> = {
  "demo:use": "Use the public demonstration",
  "labs:run": "Run browser-based labs",
  "workspace:read": "Read private TA workspace",
  "workspace:write": "Write private TA workspace",
  "reports:submit": "Submit reviewed weekly reports",
  "approvals:decide": "Make real academic approval decisions",
  "grades:finalize": "Finalize grades (Canvas only; never in this app)",
  "audit:read": "Read server audit log",
  "settings:admin": "Administer platform settings",
};

const DEMO: Permission[] = ["demo:use", "labs:run"];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  public: DEMO,
  "demo-student": DEMO,
  "demo-ta": DEMO,
  "demo-professor": DEMO,
  ta: [...DEMO, "workspace:read", "workspace:write", "reports:submit"],
  professor: [...DEMO, "approvals:decide", "audit:read"],
  admin: [...DEMO, "audit:read", "settings:admin"],
};

/** Server-verified roles only. Demo roles are never real. */
export const REAL_ROLES: Role[] = ["ta", "professor", "admin"];

export function can(role: Role, permission: Permission): boolean {
  // grades:finalize is intentionally granted to no role: grades live in Canvas.
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function isDemoRole(role: Role): boolean {
  return role === "public" || role.startsWith("demo-");
}
