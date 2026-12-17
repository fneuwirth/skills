import { createEnv } from "@t3-oss/env-core";

/*
 * Every environment variable the app reads is declared here. This file must not touch
 * `import.meta.env`: vite.config.ts loads it before Vite runs, to stop the build and the dev
 * server when a variable is missing. AGENTS.md lists the steps for adding a variable.
 */

type RuntimeEnv = Record<string, string | boolean | number | undefined>;

/**
 * Validates `runtimeEnv` and throws `Invalid environment variables` when a variable is wrong. With
 * `skipValidation` it returns `runtimeEnv` unchecked: tests and the CI build use that, so neither
 * depends on the environment.
 */
function parseEnv(runtimeEnv: RuntimeEnv, isServer: boolean, skipValidation: boolean) {
  return createEnv({
    /*
     * Server only: secrets and everything else the browser must not see. Reading one of these in
     * browser code throws.
     *
     *   SESSION_SECRET: z.string().min(1),
     */
    server: {},

    /*
     * Sent to the browser and fixed at build time, so never a secret. The name starts with `VITE_`.
     *
     *   VITE_APP_URL: z.url(),
     */
    clientPrefix: "VITE_",
    client: {},

    isServer,
    runtimeEnv,
    skipValidation,
    // `NAME=` in a .env file counts as missing, not as an empty string.
    emptyStringAsUndefined: true,
  });
}

export { parseEnv };
