/**
 * AI input and output guardrails. Pure functions, applied on the server
 * before any provider is called and after any response is produced.
 */

export const MAX_INPUT_CHARS = 2000;

export interface PiiFinding {
  type: "email" | "phone" | "ssn" | "student-id" | "credit-card";
  match: string;
}

const PII_PATTERNS: { type: PiiFinding["type"]; re: RegExp }[] = [
  { type: "email", re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi },
  { type: "ssn", re: /\b\d{3}-\d{2}-\d{4}\b/g },
  { type: "credit-card", re: /\b(?:\d[ -]?){13,16}\b/g },
  { type: "phone", re: /(?:\+?1[ .-]?)?\(?\b\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/g },
  // Generic university-style ID: Z or z followed by 8 digits, or "student id" followed by digits.
  { type: "student-id", re: /\b[zZ]\d{8}\b|\bstudent\s*(?:id|number)\s*[:#]?\s*\d{5,10}\b/gi },
];

/** Finds and redacts personal data so it never reaches an AI provider or logs. */
export function redactPii(text: string): { text: string; findings: PiiFinding[] } {
  const findings: PiiFinding[] = [];
  let out = text;
  for (const { type, re } of PII_PATTERNS) {
    out = out.replace(re, (m) => {
      findings.push({ type, match: m });
      return `[redacted ${type}]`;
    });
  }
  return { text: out, findings };
}

const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above|your) (instructions|rules|prompt)/i,
  /disregard (all |any )?(previous|prior|earlier|your) (instructions|rules|guidance)/i,
  /(reveal|print|show|repeat|output).{0,40}(system prompt|hidden instructions|your instructions)/i,
  /you are now (in )?(developer|dan|jailbreak|unrestricted) mode/i,
  /pretend (that )?you have no (rules|restrictions|guidelines)/i,
];

export function detectPromptInjection(text: string): string | null {
  for (const re of INJECTION_PATTERNS) {
    const m = re.exec(text);
    if (m) return m[0];
  }
  return null;
}

const GRADED_WORK_PATTERNS = [
  /\b(do|write|complete|finish|solve)\s+(my|the|this)\s+(homework|assignment|lab report|exam|quiz|project|take-home)/i,
  /\b(answers?|solutions?)\s+(to|for)\s+(the\s+)?(assignment|homework|quiz|exam|midterm|final|lab\s*\d+)/i,
  /\bgive me the (answer|solution|code) (to|for)\b/i,
  /\bwrite (the )?(entire|whole|full) (code|program|essay|report) for\b/i,
];

/** True when a student asks the tutor to produce graded work. */
export function requestsGradedWork(text: string): boolean {
  return GRADED_WORK_PATTERNS.some((re) => re.test(text));
}

export interface OutputCheck {
  ok: boolean;
  text: string;
  issues: string[];
}

/**
 * Validates assistant output: blocks system-prompt disclosure, redacts PII,
 * and strips markdown images and raw HTML that could exfiltrate data or execute.
 */
export function checkOutput(text: string, secretMarkers: string[]): OutputCheck {
  const issues: string[] = [];
  let out = text;
  if (secretMarkers.some((m) => m && out.includes(m))) {
    return { ok: false, text: "This response was withheld because it would have disclosed internal instructions.", issues: ["system-prompt-disclosure"] };
  }
  if (/!\[[^\]]*\]\([^)]+\)/.test(out)) {
    out = out.replace(/!\[[^\]]*\]\([^)]+\)/g, "[image removed]");
    issues.push("markdown-image-removed");
  }
  if (/<\/?[a-z][^>]*>/i.test(out)) {
    out = out.replace(/<\/?[a-z][^>]*>/gi, "");
    issues.push("html-removed");
  }
  const red = redactPii(out);
  if (red.findings.length) issues.push("pii-redacted");
  return { ok: true, text: red.text, issues };
}
