import { afterEach, describe, expect, it, vi } from "vitest";
import { getLocalOllamaTagsUrl } from "@/lib/runtime/ollama";
import { POST as testRuntime } from "@/app/api/runtime/test/route";

describe("local Ollama URL validation", () => {
  it("allows only loopback Ollama on its standard HTTP port", () => {
    expect(getLocalOllamaTagsUrl("http://127.0.0.1:11434")).toBe("http://127.0.0.1:11434/api/tags");
    expect(getLocalOllamaTagsUrl("http://localhost:11434/")).toBe("http://localhost:11434/api/tags");
    expect(getLocalOllamaTagsUrl("http://[::1]:11434")).toBe("http://[::1]:11434/api/tags");
  });

  it("rejects remote, non-HTTP, redirected-path, and credential-bearing URLs", () => {
    expect(getLocalOllamaTagsUrl("http://metadata.google.internal:11434")).toBeNull();
    expect(getLocalOllamaTagsUrl("https://localhost:11434")).toBeNull();
    expect(getLocalOllamaTagsUrl("http://localhost:8080")).toBeNull();
    expect(getLocalOllamaTagsUrl("http://localhost:11434/private")).toBeNull();
    expect(getLocalOllamaTagsUrl("http://user:pass@localhost:11434")).toBeNull();
  });

  it("does not fetch a remote configured Ollama address", async () => {
    vi.stubEnv("OLLAMA_BASE_URL", "http://169.254.169.254");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const response = await testRuntime(new Request("http://localhost/api/runtime/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "local" }),
    }));

    expect(response.status).toBe(503);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("refuses redirects while checking local Ollama", async () => {
    vi.stubEnv("OLLAMA_BASE_URL", "http://127.0.0.1:11434");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ models: [] }));
    const response = await testRuntime(new Request("http://localhost/api/runtime/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "local" }),
    }));

    expect(response.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledWith("http://127.0.0.1:11434/api/tags", expect.objectContaining({ redirect: "error" }));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
