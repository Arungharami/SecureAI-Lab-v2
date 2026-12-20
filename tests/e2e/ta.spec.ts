import { expect, test } from "@playwright/test";

test.describe("TA operating system", () => {
  test("creates a task", async ({ page }) => {
    await page.goto("/ta/tasks");
    await page.getByRole("button", { name: "New task" }).click();
    await page.getByLabel("Title").fill("E2E: prepare lab 3 walkthrough");
    await page.getByRole("button", { name: "Create task" }).click();
    await expect(page.getByText("E2E: prepare lab 3 walkthrough")).toBeVisible();
    await page.reload();
    await expect(page.getByText("E2E: prepare lab 3 walkthrough")).toBeVisible();
  });

  test("timer starts and pauses", async ({ page }) => {
    await page.goto("/ta/worklog");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect(page.getByRole("link", { name: /TA timer running/ })).toBeVisible();
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByRole("link", { name: /TA timer paused/ })).toBeVisible();
  });

  test("adds a manual entry", async ({ page }) => {
    await page.goto("/ta/worklog");
    await page.getByRole("button", { name: "Manual entry" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Start").fill("2026-01-05T09:00");
    await dialog.getByLabel("End").fill("2026-01-05T10:30");
    await dialog.getByRole("button", { name: "Save entry" }).click();
    await expect(dialog).toBeHidden();
  });

  test("weekly report cannot be exported before review", async ({ page }) => {
    await page.goto("/ta/reports");
    await page.getByRole("button", { name: /Generate draft|Regenerate/ }).click();
    const md = page.getByRole("button", { name: "Markdown" });
    await expect(md).toBeDisabled();
    await page.getByLabel(/I have reviewed this report/).check();
    await expect(md).toBeEnabled();
  });

  test("readiness tracker requires evidence before confirming", async ({ page }) => {
    await page.goto("/ta/readiness");
    await expect(page.getByText("0 / 10")).toBeVisible();
    const status = page.getByLabel("Status").first();
    await status.selectOption("confirmed");
    await expect(page.getByRole("alert").first()).toContainText(/evidence/i);
    await expect(page.getByText("0 / 10")).toBeVisible();
    await page.getByLabel(/Evidence reference/).first().fill("Synthetic: syllabus link in course shell");
    await page.getByLabel("Status").first().selectOption("confirmed");
    await expect(page.getByText("1 / 10")).toBeVisible();
    await expect(page.getByText("10%", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("1 / 10")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Confirmed, with evidence \(1\)/ })).toBeVisible();
  });
});
