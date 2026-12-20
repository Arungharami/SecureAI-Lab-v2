import "server-only";
import { gateway, generateText } from "ai";
import type { LiveGenerate } from "./service";

/**
 * Provider-independent live adapter using the Vercel AI Gateway.
 *
 * Enabled only when AI_MODE=live AND AI_GATEWAY_API_KEY is set on the server.
 * The model is chosen by AI_MODEL (e.g. "anthropic/claude-haiku-5.5"), so the
 * provider can change without code changes. Keys never reach the client.
 */
export const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

export function aiStatus(env: NodeJS.ProcessEnv = process.env): { mode: "simulated" | "live"; model: string | null; reason: string } {
  if (env.AI_MODE !== "live") return { mode: "simulated", model: null, reason: "AI_MODE is not 'live'; deterministic offline mode." };
  if (!env.AI_GATEWAY_API_KEY) return { mode: "simulated", model: null, reason: "AI_GATEWAY_API_KEY missing; falling back to offline mode." };
  return { mode: "live", model: env.AI_MODEL || DEFAULT_MODEL, reason: "Live provider configured." };
}

export function liveGenerator(env: NodeJS.ProcessEnv = process.env): LiveGenerate | undefined {
  const status = aiStatus(env);
  if (status.mode !== "live" || !status.model) return undefined;
  const model = status.model;
  return async ({ instructions, prompt, maxOutputTokens }) => {
    const result = await generateText({
      model: gateway(model),
      instructions,
      prompt,
      maxOutputTokens,
      temperature: 0.3,
      maxRetries: 1,
      timeout: 20_000,
    });
    return result.text;
  };
}
