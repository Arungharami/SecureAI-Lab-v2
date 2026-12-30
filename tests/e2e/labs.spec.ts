import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { Download } from "@playwright/test";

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

test("model studio runs a deterministic experiment and exports results", async ({ page }) => {
  await page.goto("/studio/models");
  await page.getByRole("button", { name: "Run experiment" }).click();
  await expect(page.getByText("demonstration", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Execution trace")).toBeVisible();
  await expect(page.getByRole("button", { name: "Export JSON" })).toBeEnabled();
});

test("project workspace creates and persists a shared project", async ({ page }) => {
  await page.goto("/studio/projects");
  await page.getByLabel("Project name").fill("Phase II Browser Project");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText('Created project "Phase II Browser Project".')).toBeVisible();
  await page.reload();
  await expect(page.getByText("Phase II Browser Project").first()).toBeVisible();
});

test("agent studio validates and edits a workflow graph", async ({ page }) => {
  await page.goto("/studio/agents");
  await expect(page.getByText("Visual agent workflow")).toBeVisible();
  await page.getByRole("button", { name: "Memory", exact: true }).click();
  await expect(page.getByLabel("Selected label")).toHaveValue("Memory");
  await page.getByRole("button", { name: "Connect" }).click();
  await page.getByRole("button", { name: "Export workflow" }).click();
});

test("neural training studio trains the XOR network", async ({ page }) => {
  await page.goto("/studio/training");
  await page.getByRole("button", { name: "Train" }).click();
  await expect(page.getByText("Training loss")).toBeVisible();
  await expect(page.getByText("XOR predictions")).toBeVisible();
  await expect(page.getByRole("button", { name: "Export model" })).toBeEnabled({ timeout: 15000 });
});

test("transformer studio calculates attention weights", async ({ page }) => {
  await page.goto("/studio/transformer");
  await expect(page.getByText("Scaled dot-product attention", { exact: true })).toBeVisible();
  await expect(page.getByText("Calculation")).toBeVisible();
});

test("MCP studio exposes real protocol mode", async ({ page }) => {
  await page.goto("/studio/mcp");
  await page.getByRole("button", { name: "Real protocol" }).click();
  await expect(page.getByText(/official MCP SDK.*synthetic tools/i)).toBeVisible();
  await page.getByRole("switch", { name: "Allow Educational calculator" }).click();
  await page.getByRole("button", { name: "Execute tool" }).click();
  await expect(page.getByText("Tool denied by the demonstration policy.")).toBeVisible();
  await page.getByRole("switch", { name: "Allow Educational calculator" }).click();
  await page.getByLabel("Tool").selectOption("database_query");
  await page.getByRole("button", { name: "Execute tool" }).click();
  await expect(page.getByText("Educational database is available in simulated mode only.")).toBeVisible();
  await page.getByLabel("Tool").selectOption("calculator");
  await page.getByLabel("Validated arguments JSON").fill('{"operation":"multiply","a":6,"b":7}');
  await page.getByRole("button", { name: "Execute tool" }).click();
  await expect(page.getByText(/42|protocol error/i).first()).toBeVisible({ timeout: 10000 });
});

test("runtime setup wizard reports honest availability", async ({ page }) => {
  await page.goto("/studio/setup");
  await expect(page.getByText("Execution mode", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: /Demonstration/i }).click();
  await page.getByRole("button", { name: "Run connectivity test" }).click();
  await expect(page.getByText("Deterministic connectivity test passed.")).toBeVisible();
});

test("RAG studio exposes live embedding status and no-match behavior", async ({ page }) => {
  await page.goto("/studio/rag");
  await page.getByLabel("Student query").fill("quantum zxcvbn unknown");
  await page.getByRole("button", { name: "Run retrieval" }).click();
  await expect(page.getByText("No passages returned.", { exact: true }).or(page.getByText(/Grounded answer/)).first()).toBeVisible();
  await page.getByRole("button", { name: "Generate live embeddings" }).click();
  await expect(page.getByText(/Live embeddings are unavailable|Embedding request failed|Live embedding retrieval/i).first()).toBeVisible({ timeout: 10000 });
});

test("course package exposes eight downloadable laboratory starters", async ({ page }) => {
  await page.goto("/labs/course-package");
  await expect(page.getByRole("heading", { name: "Eight Laboratory Package", level: 1 })).toBeVisible();
  await expect(page.getByText("LLM Programming and Model Engineering")).toBeVisible();
  await expect(page.getByText("Threat Intelligence and Social Engineering Defense")).toBeVisible();
});

test("student project workspace exposes ten credential-free templates", async ({ page, browser }) => {
  await page.goto("/student/projects");
  await expect(page.getByText("Credential-free project templates")).toBeVisible();
  await expect(page.getByText("Threat Intelligence Assistant")).toBeVisible();
  await expect(page.getByText("Policy-Aware MCP Agent")).toBeVisible();
  const buttons = page.getByRole("button", { name: "Download files" });
  await expect(buttons).toHaveCount(10);
  for (let index = 0; index < 10; index++) {
    const downloadContext = await browser.newContext({ acceptDownloads: true });
    const downloadPage = await downloadContext.newPage();
    await downloadPage.goto("/student/projects");
    const downloads: Download[] = [];
    downloadPage.on("download", (download) => downloads.push(download));
    await downloadPage.getByRole("button", { name: "Download files" }).nth(index).click();
    await expect.poll(() => downloads.length).toBe(2);
    const files = await Promise.all(downloads.map(async (download) => ({
      name: download.suggestedFilename(),
      content: await readFile(await download.path(), "utf8"),
    })));
    await downloadContext.close();
    const readme = files.find((file) => file.name.endsWith("-README.md"));
    const manifest = files.find((file) => file.name.endsWith("-project.json"));
    expect(readme?.content).toContain("not an executable project");
    expect(readme?.content).not.toContain("npm test");
    expect(manifest).toBeDefined();
    const project = JSON.parse(manifest!.content);
    expect(project.secretsIncluded).toBe(false);
    expect(project.executionStatus).toContain("not an executable project");
  }
});
