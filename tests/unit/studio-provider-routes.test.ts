import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const aiMocks = vi.hoisted(() => ({
  embedMany: vi.fn(),
  gateway: Object.assign(
    vi.fn((model: string) => ({ model })),
    { embeddingModel: vi.fn((id: string) => ({ model: id })) },
  ),
  generateText: vi.fn(),
  streamText: vi.fn(),
}));
const providerMocks = vi.hoisted(() => ({
  aiStatus: vi.fn(),
}));

vi.mock("ai", () => aiMocks);
vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/provider", () => providerMocks);

import { POST as runStudio } from "@/app/api/studio/run/route";
import { POST as streamStudio } from "@/app/api/studio/stream/route";
import { POST as runRag } from "@/app/api/studio/rag/route";

const request = (path: string, body: unknown) => new Request(`http://localhost${path}`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

beforeEach(() => {
  vi.stubEnv("AI_MODE", "live");
  vi.stubEnv("AI_GATEWAY_API_KEY", "test-only");
  vi.stubEnv("AI_MODEL", "openai/test-model");
  providerMocks.aiStatus.mockReturnValue({ mode: "live", model: "openai/test-model", reason: "Test provider enabled." });
  aiMocks.generateText.mockResolvedValue({
    text: "The learner is student@example.test",
    usage: { inputTokens: 4, outputTokens: 5 },
  });
  aiMocks.streamText.mockReturnValue({ text: Promise.resolve("The learner is student@example.test") });
  aiMocks.embedMany.mockImplementation(({ values }: { values: string[] }) => Promise.resolve({
    embeddings: values.map(() => [1, 0]),
    usage: {},
  }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("Studio provider routes under mocked live status", () => {
  it("redacts model inputs and output in Studio runs", async () => {
    const response = await runStudio(request("/api/studio/run", {
      config: {
        provider: "openai",
        model: "openai/test-model",
        executionMode: "live",
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 128,
        systemInstructions: "Contact student@example.test",
        userMessage: "Please contact student@example.test",
      },
      approvedTool: "search_notes",
      toolAllowed: true,
      humanApproval: false,
      toolBudget: 1,
      timeoutMs: 10000,
      retries: 0,
    }));

    expect(response.status).toBe(200);
    const providerInput = aiMocks.generateText.mock.calls[0][0];
    expect(providerInput.instructions).not.toContain("student@example.test");
    expect(providerInput.prompt).not.toContain("student@example.test");
    expect(JSON.stringify(await response.json())).not.toContain("student@example.test");
  });

  it("redacts model inputs and buffers/redacts the complete streamed response", async () => {
    const response = await streamStudio(request("/api/studio/stream", {
      system: "Contact student@example.test",
      prompt: "Please contact student@example.test",
      temperature: 0.2,
      topP: 0.9,
      maxOutputTokens: 128,
    }));

    expect(response.status).toBe(200);
    const providerInput = aiMocks.streamText.mock.calls[0][0];
    expect(providerInput.instructions).not.toContain("student@example.test");
    expect(providerInput.prompt).not.toContain("student@example.test");
    expect(aiMocks.gateway).toHaveBeenCalledWith("openai/test-model");
    expect(response.headers.get("X-SecureAI-Model")).toBe("openai/test-model");
    expect(await response.text()).not.toContain("student@example.test");
  });

  it("rejects caller-selected streaming models before contacting the provider", async () => {
    const response = await streamStudio(request("/api/studio/stream", {
      model: "openai/attacker-selected-model",
      prompt: "Hello",
    }));

    expect(response.status).toBe(400);
    expect(aiMocks.gateway).not.toHaveBeenCalled();
    expect(aiMocks.streamText).not.toHaveBeenCalled();
  });

  it("blocks provider-backed Studio and RAG requests when hosted access is disabled", async () => {
    providerMocks.aiStatus.mockReturnValue({
      mode: "simulated",
      model: null,
      reason: "Hosted inference is disabled until authenticated access and durable shared usage limits are verified.",
    });
    const runResponse = await runStudio(request("/api/studio/run", {
      config: {
        provider: "openai",
        model: "openai/test-model",
        executionMode: "live",
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 128,
        systemInstructions: "",
        userMessage: "Hello",
      },
      approvedTool: "search_notes",
      toolAllowed: true,
      humanApproval: false,
      toolBudget: 1,
      timeoutMs: 10000,
      retries: 0,
    }));
    const streamResponse = await streamStudio(request("/api/studio/stream", { prompt: "Hello" }));
    const ragResponse = await runRag(request("/api/studio/rag", {
      query: "approved security policy",
      chunkSize: 180,
      chunkOverlap: 20,
      topK: 3,
    }));

    expect(runResponse.status).toBe(503);
    expect(streamResponse.status).toBe(503);
    expect(ragResponse.status).toBe(503);
    expect(aiMocks.generateText).not.toHaveBeenCalled();
    expect(aiMocks.streamText).not.toHaveBeenCalled();
    expect(aiMocks.embedMany).not.toHaveBeenCalled();
    expect(aiMocks.gateway).not.toHaveBeenCalled();
  });

  it("redacts the RAG query before embedding and returning it", async () => {
    const response = await runRag(request("/api/studio/rag", {
      query: "Find notes for student@example.test",
      chunkSize: 180,
      chunkOverlap: 20,
      topK: 3,
    }));

    expect(response.status).toBe(200);
    const providerInput = aiMocks.embedMany.mock.calls[0][0];
    expect(providerInput.values[0]).not.toContain("student@example.test");
    expect(JSON.stringify(await response.json())).not.toContain("student@example.test");
  });
});
