# TypeScript

Applies to every repo that holds TypeScript.

## Tools

| Rule from `rules/every-repo.md` | Tool                                                   |
| ------------------------------- | ------------------------------------------------------ |
| Package manager                 | pnpm, pinned in `packageManager` in `package.json`     |
| Lint                            | oxlint with type-aware rules (`oxlint-tsgolint`)       |
| Format                          | oxfmt                                                  |
| Type check                      | `tsc --noEmit`                                         |
| Tests                           | Vitest in Node                                         |
| Validation                      | Zod, wherever data enters that the code does not write |
| Environment variables           | t3-env with Zod, in the flavor of the framework        |

Zod and t3-env come in when the project has such data or such variables. A web app has both from the start.

## Files

Copy from `files/typescript/` and change only what the last column says.

| File                  | Goes to                    | Change                                                                                                                        |
| --------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `oxfmtrc.json`        | `.oxfmtrc.json`            | Point `sortTailwindcss.stylesheet` at the stylesheet, or remove `sortTailwindcss` without Tailwind. List the generated files. |
| `oxlint.config.ts`    | `oxlint.config.ts`         | Remove the parts of layers the project does not have, see "Lint Config".                                                      |
| `tsconfig.json`       | `tsconfig.json`            | See "tsconfig.json".                                                                                                          |
| `mise.toml`           | `mise.toml`                | Set Node to the latest version mise offers. Remove the comment about the host when no host reads `engines.node`.              |
| `pnpm-workspace.yaml` | `pnpm-workspace.yaml`      | It replaces the scaffolder's. List under `allowBuilds` only the packages whose blocked build script breaks this project.      |
| `ci.yml`              | `.github/workflows/ci.yml` | See "CI". Check that the action tags are the latest.                                                                          |
| `vitest.config.ts`    | `vitest.config.ts`         | None.                                                                                                                         |

## tsconfig.json

The copied file wins over the scaffolder's: every option under "Linting", the `~/*` path and `lib` stay as they are.
Add what the framework needs or writes back on its first build, and remove `vite/client` from `types` without Vite.
Run the build once and commit the file only when the build leaves it unchanged.

## package.json

```json
{
  "private": true,
  "type": "module",
  "scripts": {
    "build": "<build command of the stack>",
    "check": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test",
    "dev": "<dev command of the stack>",
    "format": "oxfmt",
    "format:check": "oxfmt --check",
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "engines": { "node": "<major>.x", "pnpm": "<major>.x" },
  "packageManager": "pnpm@<exact version>"
}
```

`engines.node` holds the major version of the Node in `mise.toml`, and `engines.pnpm` the major version in `packageManager`.
`engineStrict` in `pnpm-workspace.yaml` makes a different Node fail the install. pnpm checks `engines.pnpm` on its own.

Keep a scaffolder script that does something the list lacks, such as a preview. Remove one that repeats another.
Remove the scaffolder's `.npmrc`, its `pnpm` field and its `imports` field in `package.json` when the copied files cover them.

## Lint Config

`oxlint.config.ts` is the config of a TypeScript, React and TanStack Start app. Every category is an error.
Each rule that is off has a comment with its reason. When the reason does not hold in this project, turn the rule back on.

Without React, remove:

- the plugins `react` and `jsx-a11y`, and `settings`
- the four `react` entries under `paths` in `no-restricted-imports`
- the "React" section and every rule that starts with `react/`
- the override for `src/components/ui/**`

Without TanStack Start:

- Remove `src/routeTree.gen.ts` from `ignorePatterns` and both overrides for `src/routes/**`.
- Remove the override for `vite.config.ts`, unless the project validates its environment there.
- Rewrite the messages of the hook bans. They name loaders and search params of TanStack Router.
- Turn `typescript/explicit-function-return-type` and `typescript/explicit-module-boundary-types` on. They are off only because TanStack's types flow through inference.
- Add the linter's plugin for the framework when it has one.
- Give the framework's own routes folder the test ban the removed override had.
- A framework that loads files by name needs a default export in them. Allow it only for those file names, and keep `react/only-export-components` on with a list of the export names the framework reads.

Without a file that reads the environment, remove the override for `src/env.ts`.
Without a browser, set `env.browser` to `false`.

A newer oxlint can report rules the copied config did not know. Change the code to pass. Switch a rule off only for one of the three valid reasons, and name it in the report.

## CI

The copied workflow builds with `SKIP_ENV_VALIDATION` and ends by comparing `src/routeTree.gen.ts`.

- Without an environment check in the build, remove the flag.
- Point the last step at the committed files this stack generates or rewrites on build. Remove it when there are none.
- A check that needs generated types runs the generator first, so it passes in a fresh clone.

## Code Rules

The config enforces these. Write code that passes them from the start.

- No `any`, no `as` except `as const`, no `!` and no `@ts-` comments. Narrow or validate.
- Import from `src` with the `~/` alias. A relative import is an error.
- Named exports only, at the end of the file. Config files may export a default.
- One `import type` line per module, next to the value import from the same module.
- Functions are declarations, not arrow functions in a `const`.
- Limits: complexity 10, depth 3, 3 parameters, 15 statements, 80 lines a function, 300 lines a file.
- No magic numbers. Give the number a name.
- A file without JSX has the extension `.ts`.

## Server Code

- Every input from outside passes a Zod schema: request data, responses of other services and model output.
- A function the client calls returns an expected failure as data, in a union the caller narrows: `{ ok: true, value }` or `{ ok: false, error }`.

## Vercel

Vercel is the default host for a web app.

- Vercel deploys with the Node major version in `engines.node`. It picks its pnpm from the lockfile, and pnpm 10 or newer then switches to the version in `packageManager`.
- Add `.vercel` to `.gitignore`.
- Tell the user to set every environment variable in the Vercel project before a deployment.
- Not verified on a real deployment yet: `engines.node`, `engines.pnpm` and a build that fails on a missing variable have only passed a local `vercel build`. Remove this line once a deployment has passed.

## Several Packages

Use a pnpm workspace with `apps/` and `packages/`.
One `oxlint.config.ts`, one `.oxfmtrc.json` and one `check` command sit at the root and cover every package.
Each package extends one shared `tsconfig.json` for the strict options.
