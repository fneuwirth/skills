import { parseEnv } from "~/env-schema";

/*
 * The validated environment. Import `env` from "~/env" instead of reading `process.env`, which is
 * a lint error in every other file. The variables are declared in src/env-schema.ts.
 */

// Tests skip the validation, so no test depends on the environment. A test that needs a value
// mocks this module.
const isTest = import.meta.env.MODE === "test";
const isServer = import.meta.env.SSR || isTest;

// `import.meta.env` comes last, so the server renders the `VITE_` values the browser bundle got at
// build time.
const env = parseEnv(
  isServer ? { ...process.env, ...import.meta.env } : { ...import.meta.env },
  isServer,
  isTest,
);

export { env };
