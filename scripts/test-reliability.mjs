import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runVitest } from "./lib/vitest-launch.mjs";

// Three separate Vitest processes share one new, initially empty cache
// directory: a cold start followed by two warm starts. The developer's own
// cache is untouched. The first failing run stops the sequence with its exit
// code; there are no retries.
const cache = mkdtempSync(join(tmpdir(), "secureai-vitest-"));
for (const condition of ["clean", "warm-1", "warm-2"]) {
  console.log(`Unit reliability: ${condition} (cache ${cache})`);
  const status = runVitest(["run"], { ...process.env, VITEST_CACHE_DIR: cache });
  if (status !== 0) {
    console.error(`Unit reliability: ${condition} failed with exit code ${status}`);
    process.exit(status);
  }
}
console.log("Unit reliability: all three runs passed");
