import { expect, test } from "@playwright/test";
import { ROUTES } from "../../src/content/routes";

test.describe("every registered route renders", () => {
  for (const route of ROUTES) {
    test(`${route.href} (${route.status})`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        // On protected Vercel previews the platform injects its feedback toolbar
        // from vercel.live. The app's CSP blocks it by design; that is not an app error.
        if (process.env.E2E_BASE_URL && /vercel\.live/.test(m.text())) return;
        errors.push(m.text());
      });
      const res = await page.goto(route.href);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      if (route.status === "planned") await expect(page.getByText("Not implemented in v1.0.0")).toBeVisible();
      // Let client components hydrate and read local storage.
      await page.waitForLoadState("networkidle");
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("unknown routes return 404", async ({ page }) => {
    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
});
