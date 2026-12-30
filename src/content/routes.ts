/**
 * Single source of truth for every route in SecureAI Lab.
 *
 * Status meanings (shown in the UI, never overstated):
 * - functional: works end to end in this release.
 * - demo: works, but on synthetic demonstration data only.
 * - planned: not implemented; the page says so and describes the plan.
 */

export type RouteStatus = "functional" | "demo" | "planned";

export type SectionId = "public" | "ta" | "professor" | "student" | "labs" | "studios" | "research" | "admin";

export interface RouteEntry {
  href: string;
  title: string;
  section: SectionId;
  status: RouteStatus;
  description: string;
  /** Lucide icon name; resolved in components/layout/icons.ts. */
  icon: string;
  /** Hide from sidebar (still in command palette and tests). */
  hidden?: boolean;
}

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "ta", label: "Teaching Assistant" },
  { id: "professor", label: "Professor" },
  { id: "student", label: "Student" },
  { id: "labs", label: "Laboratories" },
  { id: "studios", label: "Engineering Studios" },
  { id: "research", label: "Research & Insights" },
  { id: "admin", label: "Administration" },
  { id: "public", label: "Public" },
];

export const ROUTES: RouteEntry[] = [
  // Public
  { href: "/", title: "Home", section: "public", status: "functional", icon: "House", description: "Landing page." },
  { href: "/about", title: "About", section: "public", status: "functional", icon: "Info", description: "Project purpose, status and disclaimers." },
  { href: "/demo", title: "Demo guide", section: "public", status: "functional", icon: "CirclePlay", description: "A guided tour of the demonstration." },
  { href: "/course", title: "Course overview", section: "public", status: "demo", icon: "GraduationCap", description: "Course context. Canvas is authoritative." },
  { href: "/course/roadmap", title: "Proposed roadmap", section: "public", status: "demo", icon: "Map", description: "16-module proposed curriculum, pending professor approval." },
  { href: "/course/resources", title: "Course resources", section: "public", status: "functional", icon: "Library", description: "Verified public references (OWASP, NIST, MITRE, CISA)." },
  { href: "/documentation", title: "Documentation", section: "public", status: "functional", icon: "BookOpen", description: "Architecture, operating modes and guides." },
  { href: "/security", title: "Security", section: "public", status: "functional", icon: "ShieldCheck", description: "Security model and reporting." },
  { href: "/privacy", title: "Privacy", section: "public", status: "functional", icon: "Lock", description: "What is stored, where, and what is never collected." },

  // Teaching Assistant Operating System
  { href: "/ta", title: "TA command center", section: "ta", status: "functional", icon: "LayoutDashboard", hidden: true, description: "Today's responsibilities, hours and readiness." },
  { href: "/ta/readiness", title: "Spring 2027 readiness", section: "ta", status: "functional", icon: "ClipboardCheck", description: "Pre-semester requirements. All academic approvals remain pending." },
  { href: "/ta/today", title: "Today", section: "ta", status: "functional", icon: "Sun", hidden: true, description: "Focused plan for today." },
  { href: "/ta/tasks", title: "Tasks", section: "ta", status: "functional", icon: "ListChecks", hidden: true, description: "Task lifecycle, priorities, evidence and blockers." },
  { href: "/ta/worklog", title: "Work hours", section: "ta", status: "functional", icon: "Timer", hidden: true, description: "Timer, manual entries, corrections and weekly hours." },
  { href: "/ta/reports", title: "Weekly report", section: "ta", status: "functional", icon: "FileText", hidden: true, description: "Generate, edit, review and export weekly reports." },
  { href: "/ta/lab-preparation", title: "Lab preparation", section: "ta", status: "functional", icon: "FlaskConical", description: "Readiness checklist for each laboratory." },
  { href: "/ta/office-hours", title: "Office hours", section: "ta", status: "functional", icon: "Users", hidden: true, description: "Schedule, preparation, FAQ and anonymous topic tallies." },
  { href: "/ta/grading", title: "Grading support", section: "ta", status: "demo", icon: "ClipboardCheck", description: "Synthetic rubric, checklist and review queue. No real submissions." },
  { href: "/ta/student-support", title: "Student support", section: "ta", status: "functional", icon: "LifeBuoy", description: "Troubleshooting guides and support topics." },
  { href: "/ta/calendar", title: "Calendar & tasks", section: "ta", status: "functional", icon: "CalendarDays", description: "Weekly schedule, due tasks and office hours." },
  { href: "/ta/resources", title: "TA resources", section: "ta", status: "functional", icon: "FolderOpen", description: "Handbook, onboarding checklist and templates." },
  { href: "/ta/semester-review", title: "Semester review", section: "ta", status: "functional", icon: "TrendingUp", hidden: true, description: "Monthly summaries and trends." },
  { href: "/ta/ai-copilot", title: "TA Copilot", section: "ta", status: "demo", icon: "Sparkles", hidden: true, description: "Planning and drafting assistant (simulated offline mode)." },

  // Professor Operating System
  { href: "/professor", title: "Professor overview", section: "professor", status: "demo", icon: "LayoutDashboard", description: "Demonstration workspace. Not the professor's authorization." },
  { href: "/professor/planning", title: "Course planning", section: "professor", status: "demo", icon: "Compass", description: "Objectives, responsibility matrix and decision register." },
  { href: "/professor/tasks", title: "TA delegation", section: "professor", status: "demo", icon: "Send", description: "Delegate tasks to the TA (demonstration)." },
  { href: "/professor/approvals", title: "Approvals", section: "professor", status: "demo", icon: "Stamp", hidden: true, description: "Approval lifecycle for materials and decisions." },
  { href: "/professor/rubrics", title: "Rubric builder", section: "professor", status: "demo", icon: "Table", hidden: true, description: "Build rubrics and export them as Markdown." },
  { href: "/professor/reports", title: "TA reports", section: "professor", status: "demo", icon: "FileChartColumn", hidden: true, description: "Weekly report viewer." },
  { href: "/professor/lectures", title: "Lectures", section: "professor", status: "demo", icon: "Presentation", description: "Weekly lecture organizer." },
  { href: "/professor/assignments", title: "Assignments", section: "professor", status: "demo", icon: "ClipboardList", description: "Assignment planning." },
  { href: "/professor/assessments", title: "Assessments", section: "professor", status: "demo", icon: "FileCheck", hidden: true, description: "Assessment design support." },
  { href: "/professor/ai-copilot", title: "Professor Copilot", section: "professor", status: "demo", icon: "Sparkles", hidden: true, description: "Lesson and assessment drafting assistant (simulated offline mode)." },

  // Student Learning Operating System
  { href: "/student", title: "Learning dashboard", section: "student", status: "demo", icon: "LayoutDashboard", description: "Weekly objectives and progress." },
  { href: "/student/modules", title: "Modules", section: "student", status: "demo", icon: "Layers", description: "Proposed modules with objectives and activities." },
  { href: "/student/assignments", title: "Assignments", section: "student", status: "demo", icon: "ClipboardList", description: "Optional practice planner and official Canvas access." },
  { href: "/student/learning", title: "Learning pathways", section: "student", status: "demo", icon: "Route", description: "Proposed undergraduate and graduate pathways." },
  { href: "/student/practice", title: "Practice quizzes", section: "student", status: "functional", icon: "Brain", description: "Interactive knowledge checks with explanations." },
  { href: "/student/progress", title: "Progress", section: "student", status: "functional", icon: "ChartColumn", description: "Quiz and lab progress stored in this browser." },
  { href: "/student/projects", title: "Project milestones", section: "student", status: "functional", icon: "Milestone", description: "Capstone milestone tracker." },
  { href: "/student/resources", title: "Resources", section: "student", status: "functional", icon: "Library", description: "Responsible AI guidance and references." },
  { href: "/student/tutor", title: "AI Tutor", section: "student", status: "demo", icon: "Sparkles", description: "Socratic tutor (simulated offline mode)." },

  // Laboratories
  { href: "/labs", title: "All laboratories", section: "labs", status: "functional", icon: "FlaskConical", description: "Virtual security laboratory catalogue." },
  { href: "/labs/secure-coding", title: "01 Secure Coding", section: "labs", status: "functional", icon: "CodeXml", description: "Compare unsafe and improved coding patterns." },
  { href: "/labs/prompt-injection", title: "02 Prompt Injection", section: "labs", status: "functional", icon: "ShieldExclamationPoint", description: "Trust boundaries and layered defenses." },
  { href: "/labs/rag-security", title: "03 Secure RAG", section: "labs", status: "planned", icon: "Database", description: "Document trust validation in retrieval pipelines." },
  { href: "/labs/agent-security", title: "04 Agent Security", section: "labs", status: "functional", icon: "Bot", description: "Tool permissions, approvals and least privilege." },
  { href: "/labs/phishing-detection", title: "05 Phishing Detection", section: "labs", status: "planned", icon: "MailExclamationPoint", description: "Explainable classification of synthetic emails." },
  { href: "/labs/threat-detection", title: "06 Threat Detection", section: "labs", status: "planned", icon: "Radar", description: "Synthetic log analysis." },
  { href: "/labs/data-privacy", title: "07 Data Privacy", section: "labs", status: "planned", icon: "EyeOff", description: "Redaction and data minimization." },
  { href: "/labs/model-evaluation", title: "08 Model Evaluation", section: "labs", status: "planned", icon: "Gauge", description: "Precision, recall, robustness and cost." },
  { href: "/labs/defensive-security", title: "09 Defensive Challenge", section: "labs", status: "planned", icon: "Swords", description: "Identify weaknesses and propose defenses." },
  { href: "/labs/project-studio", title: "10 Project Studio", section: "labs", status: "functional", icon: "Hammer", description: "Capstone proposal and shared project manifest." },
  { href: "/labs/course-package", title: "Eight Laboratory Package", section: "labs", status: "demo", icon: "BookOpen", description: "Standardized proposed laboratory sequence with downloadable starters." },

  // Engineering studios
  { href: "/studio/models", title: "Model Studio", section: "studios", status: "functional", icon: "Brain", description: "Configure and execute deterministic or live model experiments." },
  { href: "/studio/agents", title: "Agent Studio", section: "studios", status: "functional", icon: "Bot", description: "Build, validate and execute a controlled tool-using agent workflow." },
  { href: "/studio/evaluation", title: "Evaluation Studio", section: "studios", status: "functional", icon: "Gauge", description: "Compare repeated runs and export reproducible results." },
  { href: "/studio/projects", title: "Project Workspace", section: "studios", status: "functional", icon: "Milestone", description: "Create and continue a credential-free engineering project across studios." },
  { href: "/studio/training", title: "Neural Training Studio", section: "studios", status: "functional", icon: "Brain", description: "Train a real browser-side TensorFlow.js network on synthetic XOR data." },
  { href: "/studio/transformer", title: "Transformer Learning", section: "studios", status: "functional", icon: "Braces", description: "Explore token embeddings and scaled dot-product attention." },
  { href: "/studio/setup", title: "AI Runtime Setup", section: "studios", status: "functional", icon: "Server", description: "Choose demonstration, local, or hosted execution and test connectivity." },
  { href: "/studio/rag", title: "RAG Studio", section: "studios", status: "functional", icon: "Database", description: "Run synthetic retrieval and grounding experiments." },
  { href: "/studio/mcp", title: "MCP Studio", section: "studios", status: "functional", icon: "Plug", description: "Inspect controlled MCP tools and permissions." },
  { href: "/studio/security", title: "Security Arena", section: "studios", status: "functional", icon: "ShieldExclamationPoint", description: "Run paired synthetic defensive security exercises." },
  { href: "/studio/code", title: "Secure Code Studio", section: "studios", status: "functional", icon: "CodeXml", description: "Review and remediate controlled insecure code." },
  { href: "/studio/devsecops", title: "DevSecOps Studio", section: "studios", status: "functional", icon: "Workflow", description: "Simulate CI/CD security gates." },
  { href: "/studio/incident-response", title: "Incident Response", section: "studios", status: "functional", icon: "Siren", description: "Practice evidence-based incident triage." },
  { href: "/studio/threat-intelligence", title: "Threat Intelligence", section: "studios", status: "functional", icon: "Radar", description: "Analyze synthetic intelligence reports." },

  // Research & insights
  { href: "/research", title: "Research center", section: "research", status: "functional", icon: "Microscope", description: "Research hub." },
  { href: "/research/library", title: "Library", section: "research", status: "functional", icon: "Bookmark", description: "Curated references with citation export." },
  { href: "/research/experiments", title: "Experiments", section: "research", status: "functional", icon: "TestTube", description: "Experiment template and reproducibility checklist." },
  { href: "/research/notebooks", title: "Notebooks", section: "research", status: "planned", icon: "NotebookPen", description: "Python notebooks for supplementary experiments." },
  { href: "/knowledge", title: "Knowledge base", section: "research", status: "functional", icon: "Search", description: "Approved course knowledge used by the assistants." },
  { href: "/analytics", title: "Analytics", section: "research", status: "functional", icon: "ChartLine", description: "Hours, tasks and readiness from your local workspace." },

  // Administration
  { href: "/settings", title: "Settings", section: "admin", status: "functional", icon: "Settings", description: "Allocation, timezone, theme and data management." },
  { href: "/admin", title: "Operating modes", section: "admin", status: "functional", icon: "Server", description: "Demo, private workspace and pilot status." },
  { href: "/admin/permissions", title: "Permissions", section: "admin", status: "functional", icon: "KeyRound", description: "Role-based permission matrix." },
  { href: "/admin/audit", title: "Audit log", section: "admin", status: "functional", icon: "ScrollText", description: "Local audit events from the demo." },
];

export function routeByHref(href: string): RouteEntry | undefined {
  return ROUTES.find((r) => r.href === href);
}

export function routesInSection(section: SectionId): RouteEntry[] {
  return ROUTES.filter((r) => r.section === section);
}

export const STATUS_LABELS: Record<RouteStatus, string> = {
  functional: "Functional",
  demo: "Demo data",
  planned: "Planned",
};
