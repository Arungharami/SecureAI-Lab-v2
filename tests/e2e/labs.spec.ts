import { expect, test } from "@playwright/test";

test("prompt-injection defenses reduce attack success", async ({ page }) => {
  await page.goto("/labs/prompt-injection");
  const current = page.getByTestId("asr-current");
  const none = await page.getByTestId("asr-none").textContent();
  await expect(current).toHaveText(none!);
  await page.getByLabel("Instruction hierarchy").click();
  await page.getByLabel("Tool gating").click();
  await expect(current).not.toHaveText(none!);
});

test("secure coding lab shows unsafe and safe outcomes", async ({ page }) => {
  await page.goto("/labs/secure-coding");
  await expect(page.getByTestId("outcome-unsafe")).toBeVisible();
  await expect(page.getByTestId("outcome-safe")).toBeVisible();
});

test("agent lab records an audit log", async ({ page }) => {
  await page.goto("/labs/agent-security");
  await expect(page.getByText("Run a request to generate audit events.")).toBeVisible();
  await page.getByRole("button", { name: "Run agent" }).click();
  await expect(page.getByTestId("audit-log")).toBeVisible();
});
