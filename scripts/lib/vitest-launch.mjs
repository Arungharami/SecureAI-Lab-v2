import { spawnSync } from "node:child_process";
import { join } from "node:path";

/**
 * Launch Vitest from a working directory whose Windows drive letter is upper case.
 *
 * Root cause of the "Cannot read properties of undefined (reading 'config')" /
 * "Vitest failed to find the current suite" failure: when the shell's working
 * directory has a lower-case drive letter (`c:\...`, as the VS Code terminal
 * and Git Bash `cd /c/...` produce), the Vitest CLI module is loaded from a
 * `c:/` path while test files resolve `vitest` through Vite as `C:/...`. Node
 * treats them as two module instances, so the test file's `describe` sees no
 * runner state and every suite fails. Normalizing the drive letter before
 * Vitest starts loads one instance. No-op on other platforms.
 */
export function normalizeDrive(path) {
  return process.platform === "win32" ? path.replace(/^[a-z]:/, (d) => d.toUpperCase()) : path;
}

export function runVitest(args, env = process.env) {
  const root = normalizeDrive(process.cwd());
  const result = spawnSync(process.execPath, [join(root, "node_modules", "vitest", "vitest.mjs"), ...args], {
    cwd: root,
    stdio: "inherit",
    env,
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
}
