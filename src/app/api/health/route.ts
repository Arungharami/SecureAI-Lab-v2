import { aiStatus } from "@/lib/ai/provider";
import { authConfigured } from "@/lib/auth/session";
import { connection } from "next/server";

/** Liveness and configuration status. Reports modes only, never secret values. */
export async function GET() {
  await connection();
  const ai = aiStatus();
  return Response.json(
    {
      status: "ok",
      version: "1.0.0",
      modes: {
        publicDemo: "enabled",
        privateWorkspace: authConfigured() ? "configured" : "disabled",
        academicPilot: "disabled",
      },
      ai: { mode: ai.mode, model: ai.model },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
