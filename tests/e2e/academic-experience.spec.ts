import { expect, test } from "@playwright/test";

test("home identifies course and independent academic team", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Security EG with Generative AI");
  await expect(page.getByText("Teaching Assistant · Research & Development", { exact: true })).toBeVisible();
  await expect(page.getByText("10 hours/week TA allocation", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Dr. Ionut Cardei" })).toHaveAttribute("href", "https://professor-ionut-cardei.vercel.app/");
  await expect(page.getByRole("link", { name: "Official Canvas" }).first()).toHaveAttribute("href", "https://canvas.fau.edu/");
  await expect(page.getByText("Independent educational prototype — pending academic approval.", { exact: false })).toHaveCount(0);
  await expect(page.getByText("independent course-support environment", { exact: false })).toBeVisible();
  const footer = page.locator("footer");
  await expect(footer.getByRole("heading", { name: "CAI 4742 / COT 5930 – Security EG with Generative AI" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "professor-ionut-cardei.vercel.app" })).toHaveAttribute("href", "https://professor-ionut-cardei.vercel.app/");
  await expect(footer.getByRole("link", { name: "arungharami.info" })).toHaveAttribute("href", "https://arungharami.info/");
  await expect(footer.getByText("SecureAI Lab is an independently developed supplementary educational platform.", { exact: false })).toBeVisible();
  await expect(footer.getByText("Canvas remains the official platform for assignments, grades and announcements.", { exact: false })).toBeVisible();
  await expect(footer.getByText("Any instructor-approved Spring 2027 syllabus, if issued, remains the final curriculum authority.", { exact: false })).toBeVisible();
});

test("student flashcards and milestones persist across reload", async ({ page }) => {
  await page.goto("/student/modules");
  const moduleCard = page.locator("#foundations");
  await moduleCard.locator("summary").click();
  await moduleCard.getByRole("button", { name: "Reveal answer" }).click();
  await moduleCard.getByRole("button", { name: "Remembered" }).click();
  await expect(moduleCard.getByText("Next review (UTC):", { exact: false })).toBeVisible();
  await moduleCard.getByRole("checkbox", { name: "Mark personal milestone complete" }).check();
  await page.reload();
  await moduleCard.locator("summary").click();
  await expect(moduleCard.getByRole("checkbox", { name: "Mark personal milestone complete" })).toBeChecked();
  await expect(moduleCard.getByText("Next review (UTC):", { exact: false })).toBeVisible();
});

for (const mode of ["lectures", "assignments", "assessments"]) {
  test("faculty " + mode + " supports module selection and draft review", async ({ page }) => {
    await page.goto("/professor/" + mode);
    await page.getByLabel("Proposed module", { exact: true }).selectOption("2");
    await expect(page.getByLabel("Draft content")).not.toBeEmpty();
    await page.getByRole("checkbox").first().check();
    await expect(page.getByText("1 of 4 reviewed")).toBeVisible();
    await expect(page.getByRole("button", { name: "Export draft" })).toBeEnabled();
  });
}

test("TA suggestions are explicitly constrained by allocation", async ({ page }) => {
  await page.goto("/ta");
  await expect(page.getByText("Weekly workload planner", { exact: true })).toBeVisible();
  await expect(page.getByText("Proposed allocation by category", { exact: true })).toBeVisible();
});

test("planned RAG lab offers a transparent conceptual review", async ({ page }) => {
  await page.goto("/labs/rag-security");
  await expect(page.getByText("Not implemented in v1.0.0")).toBeVisible();
  await page.getByRole("checkbox", { name: "Enforce document access and evidence checks" }).check();
  await expect(page.getByText("With proposed control", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset design review" }).click();
  await expect(page.getByText("Without proposed control", { exact: true })).toBeVisible();
});

test("workspace navigation shows only the requested TA and professor links", async ({ page }) => {
  await page.goto("/student");
  const nav = page.locator('aside[data-slot="sidebar"]').getByRole("navigation", { name: "Workspace" });
  const links = async (start: string) => nav.locator(`a[href^="${start}"]`).evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));
  expect(await links("/ta")).toEqual(["/ta/readiness", "/ta/lab-preparation", "/ta/grading", "/ta/student-support", "/ta/calendar", "/ta/resources"]);
  expect(await links("/professor")).toEqual(["/professor", "/professor/planning", "/professor/tasks", "/professor/lectures", "/professor/assignments"]);
  await expect(nav.getByRole("link", { name: "Calendar & tasks" })).toBeVisible();
});

test("student practice planner connects course progress and Canvas", async ({ page }) => {
  await page.goto("/student");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Official Canvas" })).toHaveAttribute("href", "https://canvas.fau.edu/");
  await main.getByRole("link", { name: /Practice assignments/ }).click();
  await expect(main.getByText("Official assignments", { exact: true })).toBeVisible();
  const milestone = main.getByRole("checkbox", { name: "Complete module 1 practice milestone", exact: true });
  await milestone.check();
  await main.getByLabel("Filter milestones").selectOption("completed");
  await expect(main.getByRole("checkbox")).toHaveCount(1);
  await page.reload();
  await expect(milestone).toBeChecked();
  await main.getByLabel("Filter milestones").selectOption("open");
  await expect(milestone).toHaveCount(0);
  await page.goto("/student");
  await expect(page.getByRole("progressbar", { name: "Weekly practice milestones" })).toHaveAttribute("aria-valuenow", "6");
});
