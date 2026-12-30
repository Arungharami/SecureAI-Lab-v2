import { aiStatus } from "@/lib/ai/provider";

export async function GET() {
  const ai = aiStatus();
  const ollamaConfigured = Boolean(process.env.OLLAMA_BASE_URL);
  return Response.json({
    status: "ok",
    executionModes: {
      demonstration: { available: true, description: "Deterministic synthetic execution requires no credentials." },
      local: { available: ollamaConfigured, description: ollamaConfigured ? "Local Ollama endpoint configured." : "Set OLLAMA_BASE_URL on the server to enable local status checks." },
      hosted: { available: ai.mode === "live", model: ai.model, reason: ai.reason },
    },
  }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
