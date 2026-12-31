import { describe, expect, it } from "vitest";
import { readLimitedText } from "@/lib/http/read-limited-text";

describe("bounded request-body reads", () => {
  it("returns UTF-8 request text within the byte limit", async () => {
    const request = new Request("http://localhost/api/test", { method: "POST", body: "{\"ok\":true}" });
    await expect(readLimitedText(request, 11)).resolves.toEqual({ ok: true, text: "{\"ok\":true}" });
  });

  it("rejects a body that exceeds the limit", async () => {
    const request = new Request("http://localhost/api/test", { method: "POST", body: "12345" });
    await expect(readLimitedText(request, 4)).resolves.toEqual({ ok: false, reason: "too-large" });
  });

  it("rejects an oversized declared content length without reading the body", async () => {
    const request = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "content-length": "1000" },
      body: "x",
    });
    await expect(readLimitedText(request, 4)).resolves.toEqual({ ok: false, reason: "too-large" });
  });
});
