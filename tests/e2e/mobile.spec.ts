import { expect, test } from "@playwright/test";

test("mobile navigation opens and navigates", async ({ page }) => {
  await page.goto("/ta");
  await page.getByRole("button", { name: /open navigation|menu/i }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Calendar & tasks", exact: true }).click();
  await expect(page).toHaveURL(/\/ta\/calendar$/);
  await page.getByRole("link", { name: "Manage tasks" }).click();
  await expect(page).toHaveURL(/\/ta\/tasks$/);
});

for (const path of ["/", "/ta", "/ta/readiness", "/student", "/student/assignments", "/student/modules", "/professor/lectures", "/labs/rag-security", "/labs/prompt-injection", "/analytics", "/settings"]) {
  test(`${path} has no horizontal overflow`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("theme toggle is reachable on mobile workspace pages", async ({ page }) => {
  await page.goto("/ta");
  const toggle = page.locator("header").getByRole("button", { name: /theme/i });
  await expect(toggle).toBeInViewport();
});
