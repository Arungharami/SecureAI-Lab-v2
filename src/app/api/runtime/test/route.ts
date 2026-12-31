import "server-only";
import { z } from "zod";
import { aiStatus } from "@/lib/ai/provider";
import { readLimitedText } from "@/lib/http/read-limited-text";
import { getLocalOllamaTagsUrl } from "@/lib/runtime/ollama";

const schema = z.object({
  mode: z.enum(["demonstration", "local", "hosted"]),
});

export async function POST(req: Request) {
  const limited = await readLimitedText(req, 2 * 1024);
  if (!limited.ok) return Response.json({ error: "Request body too large." }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(limited.text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Execution mode is required." }, { status: 400 });
  if (parsed.data.mode === "demonstration") {
    return Response.json({ ok: true, mode: "demonstration", latencyMs: 1, text: "Deterministic connectivity test passed." });
  }
  if (parsed.data.mode === "local") {
    const baseUrl = process.env.OLLAMA_BASE_URL;
    if (!baseUrl) return Response.json({ ok: false, mode: "local", error: "OLLAMA_BASE_URL is not configured." }, { status: 503 });
    const tagsUrl = getLocalOllamaTagsUrl(baseUrl);
    if (!tagsUrl) return Response.json({ ok: false, mode: "local", error: "OLLAMA_BASE_URL must be local HTTP Ollama on port 11434." }, { status: 503 });
    try {
      const response = await fetch(tagsUrl, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" }, redirect: "error" });
      if (!response.ok) return Response.json({ ok: false, mode: "local", error: `Ollama returned HTTP ${response.status}.` }, { status: 502 });
      const data = await response.json();
      return Response.json({ ok: true, mode: "local", latencyMs: 0, text: "Local Ollama endpoint responded.", models: Array.isArray(data?.models) ? data.models.length : 0 });
    } catch {
      return Response.json({ ok: false, mode: "local", error: "Local Ollama endpoint timed out or is unavailable." }, { status: 502 });
    }
  }
  const ai = aiStatus();
  if (ai.mode !== "live") return Response.json({ ok: false, mode: "hosted", error: ai.reason }, { status: 503 });
  return Response.json({ ok: true, mode: "hosted", latencyMs: 0, text: "Hosted provider configuration is available. Run a model request to verify inference.", model: ai.model });
}
