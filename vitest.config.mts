import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  cacheDir: process.env.VITEST_CACHE_DIR ?? "node_modules/.vite",
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: { "server-only": fileURLToPath(new URL("./tests/unit/server-only-stub.ts", import.meta.url)) },
  },
  test: {
    environment: "node",
    // Not the cause of the historical all-suites failure (that was a lower-case
    // Windows drive letter loading Vitest twice; see scripts/lib/vitest-launch.mjs).
    // Kept off to avoid stale-transform risk; CI runs clean/warm passes.
    fsModuleCache: false,
    include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"],
    // Run in a timezone other than America/New_York to catch accidental
    // reliance on the machine timezone.
    env: { TZ: "Asia/Tokyo" },
  },
});
