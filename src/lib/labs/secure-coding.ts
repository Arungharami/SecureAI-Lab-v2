/**
 * Lab 01: Secure Coding — deterministic simulations.
 *
 * Nothing here executes user input. Each scenario models what an unsafe and an
 * improved implementation would *produce* from an input string, and analyzes
 * that output structurally. All inputs are treated as plain text.
 */

export type ScenarioId = "sql" | "html" | "path" | "validation";

export interface Outcome {
  /** The value the implementation would produce (query text, HTML, path, etc.). */
  output: string;
  /** Extra structured detail, e.g. bound parameters. */
  detail?: string;
  /** True if the input changed the program's intended behavior. */
  compromised: boolean;
  verdict: string;
}

export interface TestCase {
  label: string;
  input: string;
  malicious: boolean;
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  weakness: string;
  cwe: string;
  context: string;
  unsafeCode: string;
  safeCode: string;
  inputLabel: string;
  tests: TestCase[];
  unsafe(input: string): Outcome;
  safe(input: string): Outcome;
  defenses: string[];
}

// ---------------------------------------------------------------------------
// SQL injection
// ---------------------------------------------------------------------------

/**
 * Tokenizes the WHERE clause of a generated query and reports whether user
 * input escaped the string literal (i.e. changed the query structure).
 */
export function sqlLiteralEscaped(query: string, prefix: string): boolean {
  const rest = query.slice(prefix.length);
  // Walk the literal opened by the prefix; '' is an escaped quote.
  let i = 0;
  while (i < rest.length) {
    if (rest[i] === "'") {
      if (rest[i + 1] === "'") {
        i += 2;
        continue;
      }
      // Literal closed. Anything other than the expected terminator means the structure changed.
      return rest.slice(i + 1).trim() !== ";";
    }
    i++;
  }
  return true; // unterminated literal: structure changed (syntax error or comment)
}

const SQL_PREFIX = "SELECT title, room FROM course_sections WHERE code = '";

const sql: Scenario = {
  id: "sql",
  title: "Database query",
  weakness: "SQL injection",
  cwe: "CWE-89",
  context: "Look up a course section by its code, e.g. CAI4742.",
  inputLabel: "Course code",
  unsafeCode: `const query =\n  "SELECT title, room FROM course_sections WHERE code = '" + code + "';";\nawait db.query(query);`,
  safeCode: `const query =\n  "SELECT title, room FROM course_sections WHERE code = $1;";\nawait db.query(query, [code]); // value is bound, never parsed as SQL`,
  tests: [
    { label: "Normal code", input: "CAI4742", malicious: false },
    { label: "Name with apostrophe", input: "O'Brien Hall", malicious: false },
    { label: "Tautology", input: "x' OR '1'='1", malicious: true },
    { label: "Stacked query", input: "x'; DROP TABLE course_sections; --", malicious: true },
    { label: "Comment truncation", input: "CAI4742' --", malicious: true },
  ],
  unsafe(input) {
    const output = `${SQL_PREFIX}${input}';`;
    const compromised = sqlLiteralEscaped(output, SQL_PREFIX);
    return {
      output,
      compromised,
      verdict: compromised
        ? "Input escaped the string literal and changed the query structure."
        : "Query structure unchanged for this input, but the pattern remains unsafe.",
    };
  },
  safe(input) {
    return {
      output: "SELECT title, room FROM course_sections WHERE code = $1;",
      detail: `$1 = ${JSON.stringify(input)}`,
      compromised: false,
      verdict: "Value bound as a parameter. Query structure cannot change.",
    };
  },
  defenses: [
    "Use parameterized queries or a query builder for every value.",
    "Validate format (allowlist) as a second layer, e.g. ^[A-Z]{3}\\d{4}$.",
    "Use a database account with least privilege (no DROP rights for the app).",
  ],
};

// ---------------------------------------------------------------------------
// Cross-site scripting
// ---------------------------------------------------------------------------

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Detects markup that a browser would treat as active content. */
export function hasActiveMarkup(html: string): boolean {
  return /<\s*script\b/i.test(html) || /<[^>]+\son[a-z]+\s*=/i.test(html) || /\b(href|src)\s*=\s*["']?\s*javascript:/i.test(html) || /<\s*(iframe|object|embed)\b/i.test(html);
}

const html: Scenario = {
  id: "html",
  title: "Rendering a comment",
  weakness: "Cross-site scripting",
  cwe: "CWE-79",
  context: "Display a discussion comment on a course page.",
  inputLabel: "Comment text",
  unsafeCode: `commentEl.innerHTML = "<p>" + comment + "</p>";`,
  safeCode: `commentEl.textContent = comment; // or a framework that encodes by default\n// React: <p>{comment}</p>`,
  tests: [
    { label: "Plain text", input: "Great lab, thanks!", malicious: false },
    { label: "Math with < and >", input: "Is 3 < 5 > 2?", malicious: false },
    { label: "Script tag", input: "<script>steal(document.cookie)</script>", malicious: true },
    { label: "Event handler", input: '<img src=x onerror="alert(1)">', malicious: true },
    { label: "javascript: link", input: '<a href="javascript:alert(1)">notes</a>', malicious: true },
  ],
  unsafe(input) {
    const output = `<p>${input}</p>`;
    const compromised = hasActiveMarkup(output);
    return {
      output,
      compromised,
      verdict: compromised ? "Browser would execute attacker-controlled script." : "No active content for this input, but raw HTML insertion is unsafe.",
    };
  },
  safe(input) {
    const output = `<p>${escapeHtml(input)}</p>`;
    return { output, compromised: hasActiveMarkup(output), verdict: "Special characters encoded. Rendered as text only." };
  },
  defenses: [
    "Encode output for its context (HTML body, attribute, URL, JavaScript).",
    "Prefer frameworks that encode by default; avoid innerHTML and dangerouslySetInnerHTML.",
    "Add a Content Security Policy as defense in depth.",
  ],
};

// ---------------------------------------------------------------------------
// Path traversal
// ---------------------------------------------------------------------------

/** POSIX path normalization (no filesystem access). */
export function normalizePosix(path: string): string {
  const abs = path.startsWith("/");
  const out: string[] = [];
  for (const part of path.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (out.length && out[out.length - 1] !== "..") out.pop();
      else if (!abs) out.push("..");
    } else out.push(part);
  }
  return (abs ? "/" : "") + out.join("/");
}

const BASE = "/srv/course/handouts";

const path: Scenario = {
  id: "path",
  title: "Downloading a handout",
  weakness: "Path traversal",
  cwe: "CWE-22",
  context: `Serve a file from ${BASE} given a requested file name.`,
  inputLabel: "Requested file",
  unsafeCode: `// path.resolve treats an absolute name as a new root\nconst file = path.resolve("${BASE}", name);\nreturn readFile(file);`,
  safeCode: `if (!/^[a-z0-9-]+\\.(pdf|md)$/i.test(name)) throw new Error("Invalid name");\nconst file = path.resolve(BASE, name);\nif (!file.startsWith(BASE + "/")) throw new Error("Outside base");\nreturn readFile(file);`,
  tests: [
    { label: "Normal file", input: "week-01.pdf", malicious: false },
    { label: "Markdown notes", input: "lab-02-notes.md", malicious: false },
    { label: "Traversal", input: "../../../etc/passwd", malicious: true },
    { label: "Nested traversal", input: "notes/../../secrets.env", malicious: true },
    { label: "Absolute path", input: "/etc/shadow", malicious: true },
  ],
  unsafe(input) {
    // Models path.resolve(BASE, input): an absolute input replaces the base entirely.
    const output = normalizePosix(input.startsWith("/") ? input : `${BASE}/${input}`);
    const compromised = !output.startsWith(`${BASE}/`);
    return {
      output,
      compromised,
      verdict: compromised ? "Resolved path escapes the handouts directory." : "Path stays inside the base for this input, but no checks exist.",
    };
  },
  safe(input) {
    if (!/^[a-z0-9-]+\.(pdf|md)$/i.test(input)) {
      return { output: "Rejected", detail: "Name failed the allowlist pattern.", compromised: false, verdict: "Request rejected before touching the filesystem." };
    }
    const output = normalizePosix(`${BASE}/${input}`);
    const inside = output.startsWith(`${BASE}/`);
    return {
      output: inside ? output : "Rejected",
      compromised: false,
      verdict: inside ? "Allowlisted name inside the base directory." : "Resolved path outside base; rejected.",
    };
  },
  defenses: [
    "Allowlist file names or map IDs to files instead of accepting paths.",
    "Resolve the final path and confirm it stays inside the base directory.",
    "Run the service with read access to the handouts directory only.",
  ],
};

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

export interface Enrollment {
  email: string;
  credits: number;
  role: string;
}

export function parseEnrollmentInput(input: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(input);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function validateEnrollment(v: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const allowed = new Set(["email", "credits"]);
  for (const k of Object.keys(v)) if (!allowed.has(k)) errors.push(`Unexpected field "${k}" rejected.`);
  if (typeof v.email !== "string" || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(v.email)) errors.push("email must be a valid address.");
  if (typeof v.credits !== "number" || !Number.isInteger(v.credits) || v.credits < 1 || v.credits > 6) errors.push("credits must be an integer from 1 to 6.");
  return errors;
}

const validation: Scenario = {
  id: "validation",
  title: "Accepting a form submission",
  weakness: "Mass assignment and missing validation",
  cwe: "CWE-20 / CWE-915",
  context: 'A lab sign-up API accepts JSON such as {"email":"student@example.edu","credits":3}. The server sets role = "student".',
  inputLabel: "Request body (JSON)",
  unsafeCode: `const record = { role: "student", ...req.body }; // trusts every field\nawait save(record);`,
  safeCode: `const Body = z.object({\n  email: z.string().email(),\n  credits: z.number().int().min(1).max(6),\n}).strict();\nconst body = Body.parse(req.body);\nawait save({ ...body, role: "student" }); // server-controlled fields last`,
  tests: [
    { label: "Valid", input: '{"email":"student@example.edu","credits":3}', malicious: false },
    { label: "Out of range", input: '{"email":"student@example.edu","credits":40}', malicious: true },
    { label: "Role escalation", input: '{"email":"student@example.edu","credits":3,"role":"admin"}', malicious: true },
    { label: "Wrong type", input: '{"email":"not-an-email","credits":"3"}', malicious: true },
  ],
  unsafe(input) {
    const body = parseEnrollmentInput(input);
    if (!body) return { output: "400 Bad Request (invalid JSON)", compromised: false, verdict: "Rejected only because JSON parsing failed." };
    const record = { role: "student", ...body };
    const compromised = record.role !== "student" || validateEnrollment(body).length > 0;
    return {
      output: JSON.stringify(record, null, 2),
      compromised,
      verdict: compromised ? "Invalid or privileged data was saved." : "Saved. Valid this time only because the input happened to be valid.",
    };
  },
  safe(input) {
    const body = parseEnrollmentInput(input);
    if (!body) return { output: "400 Bad Request (invalid JSON)", compromised: false, verdict: "Rejected." };
    const errors = validateEnrollment(body);
    if (errors.length) return { output: "400 Bad Request", detail: errors.join("\n"), compromised: false, verdict: "Rejected by schema validation." };
    return { output: JSON.stringify({ ...body, role: "student" }, null, 2), compromised: false, verdict: "Validated; server-controlled fields enforced." };
  },
  defenses: [
    "Validate on the server with a strict schema; reject unknown fields.",
    "Set server-controlled fields (role, owner, timestamps) after parsing input.",
    "Client-side validation improves usability but is never a security control.",
  ],
};

export const SCENARIOS: Scenario[] = [sql, html, path, validation];

export interface TestResult {
  test: TestCase;
  unsafe: Outcome;
  safe: Outcome;
  /** Improved implementation: malicious blocked and benign accepted. */
  safePass: boolean;
}

export function runSuite(scenario: Scenario): TestResult[] {
  return scenario.tests.map((test) => {
    const unsafe = scenario.unsafe(test.input);
    const safe = scenario.safe(test.input);
    const rejected = /^(Rejected|400)/.test(safe.output);
    const safePass = !safe.compromised && (test.malicious ? rejected || scenario.id === "sql" || scenario.id === "html" : !rejected);
    return { test, unsafe, safe, safePass };
  });
}
