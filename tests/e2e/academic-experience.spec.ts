import { expect, test } from "@playwright/test";

test("home identifies course and independent academic team", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Security EG with Generative AI");
  await expect(page.getByRole("link", { name: "Dr. Ionut Cardei" })).toHaveAttribute("href", "https://professor-ionut-cardei.vercel.app/");
  await expect(page.getByRole("link", { name: "Official Canvas" }).first()).toHaveAttribute("href", "https://canvas.fau.edu/");
  await expect(page.getByText("Independent educational prototype — pending academic approval.", { exact: false })).toHaveCount(0);
  await expect(page.getByText("independent course-support environment", { exact: false })).toBeVisible();
  const footer = page.locator("footer");
  await expect(footer.getByRole("heading", { name: "CAI 4742 / COT 5930 – Security EG with Generative AI" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "professor-ionut-cardei.vercel.app" })).toHaveAttribute("href", "https://professor-ionut-cardei.vercel.app/");
  await expect(footer.getByRole("link", { name: "arungharami.info" })).toHaveAttribute("href", "https://arungharami.info/");
  await expect(footer.getByText("NB. Not an official Florida Atlantic University service.", { exact: false })).toBeVisible();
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
