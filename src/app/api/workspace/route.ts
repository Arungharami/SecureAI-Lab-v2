import { requireSession } from "@/lib/auth/session";

/**
 * Private TA workspace API (server-side). Denies by default.
 * Real TA records are never served to unauthenticated callers, whatever the
 * client claims about its role. See docs/THREAT-MODEL.md.
 */
export async function GET(req: Request) {
  const auth = await requireSession(req, "workspace:read");
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status, headers: { "Cache-Control": "no-store" } });
  return Response.json({ error: "Private workspace storage is not provisioned." }, { status: 503 });
}
