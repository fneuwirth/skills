import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import { parseEnv } from "./src/env-schema.ts";

const config = defineConfig(({ mode }) => {
  // Stops `pnpm build` and `pnpm dev` right away when a variable is missing or invalid. Without
  // this the app would build and only fail on the first request that reads the environment.
  // The CI build sets `SKIP_ENV_VALIDATION`: it has no values and its output is thrown away.
  const runtimeEnv = loadEnv(mode, process.cwd(), "");
  parseEnv(runtimeEnv, true, runtimeEnv.SKIP_ENV_VALIDATION === "true");

  return {
    resolve: { tsconfigPaths: true },
    plugins: [devtools(), nitro(), tailwindcss(), tanstackStart(), viteReact()],
  };
});

export default config;
