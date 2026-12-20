import { runVitest } from "./lib/vitest-launch.mjs";

// Usage: node scripts/vitest.mjs [vitest args]. See lib/vitest-launch.mjs for why.
process.exit(runVitest(process.argv.slice(2)));
