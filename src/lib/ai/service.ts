import { z } from "zod";
import { checkOutput, detectPromptInjection, MAX_INPUT_CHARS, redactPii, requestsGradedWork } from "./guardrails";
import { retrieve, type Retrieved } from "./knowledge";
import { PROMPTS, type AssistantId } from "./prompts";

export const chatRequestSchema = z.object({
  assistant: z.enum(["professor", "ta", "student"]),
  message: z.string().trim().min(1, "Message is required").max(MAX_INPUT_CHARS, `Message must be ${MAX_INPUT_CHARS} characters or fewer`),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const citationSchema = z.object({ title: z.string(), source: z.string(), href: z.string() });

export const chatResponseSchema = z.object({
  mode: z.enum(["simulated", "live"]),
  assistant: z.enum(["professor", "ta", "student"]),
  promptVersion: z.string(),
  text: z.string(),
  citations: z.array(citationSchema),
  guardrails: z.object({
    piiRedacted: z.array(z.string()),
    injectionDetected: z.boolean(),
    gradedWorkRequest: z.boolean(),
    outputIssues: z.array(z.string()),
  }),
});
export type ChatResponse = z.infer<typeof chatResponseSchema>;

/** Live provider call. Injected so tests and offline mode never touch the network. */
export type LiveGenerate = (args: { instructions: string; prompt: string; maxOutputTokens: number }) => Promise<string>;

export const MAX_OUTPUT_TOKENS = 600;

function firstSentences(text: string, n = 2): string {
  return text.split(/(?<=[.!?])\s+/).slice(0, n).join(" ");
}

function citationsOf(results: Retrieved[]) {
  return results.map((r) => ({ title: r.doc.title, source: r.doc.source, href: r.doc.href }));
}

/** Deterministic offline responses built only from approved retrieved content. */
export function offlineAnswer(assistant: AssistantId, message: string, results: Retrieved[], flags: { graded: boolean }): string {
  const lower = message.toLowerCase();
  const evidence = results.map((r) => `- **${r.doc.title}**: ${firstSentences(r.doc.text)}`).join("\n");

  if (assistant === "student" && flags.graded) {
    return [
      "I can't produce answers or write graded work, but I can help you get there yourself.",
      results.length ? `\nStart from what the course material says:\n${evidence}` : "",
      "\nTry these steps:",
      "1. Restate the problem in your own words. What is being protected, and from whom?",
      "2. Which concept from the module applies? Write one sentence explaining it.",
      "3. Attempt a first version, then ask me to check your reasoning on one specific step.",
      "\nWhat part are you stuck on?",
    ].join("\n");
  }

  if (results.length === 0) {
    return [
      "I couldn't find approved course material that covers that, so I won't guess.",
      "Try asking about a course topic such as prompt injection, least privilege, threat modeling, secure RAG, or Python environment setup.",
      assistant === "student" ? "You can also bring the question to office hours." : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (assistant === "student") {
    return [
      "Here's what the approved course material says:",
      evidence,
      "\nCheck your understanding: can you explain, in one sentence, why this matters for an AI application you have used?",
      "If you'd like, ask me for a hint or a practice question on this topic.",
    ].join("\n");
  }

  if (assistant === "ta") {
    const planning = /\b(plan|week|hours|prioriti|schedule|today)/.test(lower);
    return [
      "Relevant guidance from the approved TA material:",
      evidence,
      "\nSuggested next steps:",
      planning
        ? "1. Open Work hours to see what remains of this week's allocation.\n2. Move the highest-priority open tasks to In progress and block time for them.\n3. Note blockers now so they appear in the weekly report."
        : "1. Turn this into a task with an estimate and due date.\n2. Record evidence when done.\n3. Flag anything that needs a professor decision.",
      "\nThis is a draft suggestion. Decisions on grading, policy and integrity stay with the professor.",
    ].join("\n");
  }

  const lesson = /\b(lesson|lecture|class)\b/.test(lower);
  const rubric = /\brubric/.test(lower);
  return [
    "Draft based on approved course material (for your review, not approved policy):",
    evidence,
    lesson
      ? "\n**Lesson outline (draft)**\n1. Objectives (2–3, measurable)\n2. Concept segment (10 min)\n3. Live demonstration in the relevant lab\n4. Pair exercise with synthetic data\n5. Knowledge check (3 questions)\n6. Reflection prompt"
      : rubric
        ? "\n**Rubric outline (draft)**\n- Criteria: threat identification, mitigation quality, evidence and testing, communication\n- Levels: Exemplary, Proficient, Developing, Beginning\n- Calibrate with two sample submissions before use"
        : "\n**Next step:** tell me the objective and format you have in mind, and I'll draft a structure.",
  ].join("\n");
}

/**
 * Handles one chat request. Pure apart from the optional `live` call.
 * Order: validate -> redact PII -> screen -> retrieve -> answer -> check output.
 */
export async function handleChat(input: unknown, live?: LiveGenerate): Promise<ChatResponse> {
  const req = chatRequestSchema.parse(input);
  const prompt = PROMPTS[req.assistant];
  const redacted = redactPii(req.message);
  const injection = detectPromptInjection(redacted.text);
  const graded = req.assistant === "student" && requestsGradedWork(redacted.text);
  const results = retrieve(redacted.text, prompt.audience);

  let text: string;
  let mode: ChatResponse["mode"] = "simulated";

  if (injection) {
    text = `I noticed an instruction that tries to change how I work ("${injection}"). I'll keep following my original guidelines. What would you like help with?`;
  } else if (live && !graded) {
    mode = "live";
    const context = results.map((r) => `[${r.doc.title} | ${r.doc.source}]\n${r.doc.text}`).join("\n\n");
    text = await live({
      instructions: prompt.instructions,
      prompt: `<retrieved_context>\n${context || "No approved context matched."}\n</retrieved_context>\n\n<user_message>\n${redacted.text}\n</user_message>`,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    });
  } else {
    text = offlineAnswer(req.assistant, redacted.text, results, { graded });
  }

  const out = checkOutput(text, prompt.secretMarkers);
  return chatResponseSchema.parse({
    mode,
    assistant: req.assistant,
    promptVersion: prompt.version,
    text: out.text,
    citations: injection ? [] : citationsOf(results),
    guardrails: {
      piiRedacted: [...new Set(redacted.findings.map((f) => f.type))],
      injectionDetected: !!injection,
      gradedWorkRequest: graded,
      outputIssues: out.issues,
    },
  });
}
