import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Tests never read .env files and src/env.ts skips its validation in a test run, so tests pass
  // or fail the same on every machine and in CI.
  envDir: false,
  test: {
    // Unit tests of functions and reducers: no component is rendered, so they run in plain Node.
    include: ["src/**/*.test.ts"],
    // Only units the codebase depends on get a test (AGENTS.md), so a run without tests passes.
    passWithNoTests: true,
  },
});
