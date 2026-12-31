import { expect, test } from "@playwright/test";

test("tablet layouts keep the main learning and studio routes within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  for (const path of ["/", "/labs/course-package", "/studio/models", "/studio/agents", "/studio/rag", "/studio/mcp", "/student/projects"]) {
    await page.goto(path);
    await expect(page.getByRole("main"), path).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasHorizontalOverflow, path).toBe(false);
  }
});
