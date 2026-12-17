# TanStack Start

Applies to a TanStack Start app, together with `stacks/typescript.md` and `stacks/react.md`.

## Scaffold

Check the flags with `--help` first, they change between versions. This worked last:

```sh
pnpm dlx @tanstack/cli@latest create <name> --framework React --package-manager pnpm --deployment vercel --no-toolchain --no-examples --no-git --no-intent --non-interactive --no-install
```

Remove from the result:

- `.cta.json`, `.vscode/` and the scaffolder's README
- the import aliases `#/` and `@/`. The only alias is `~/`, in `tsconfig.json` and in every import.

Keep `tsr.config.json`.

## Files

Copy from `files/tanstack-start/` and change only what the last column says.

| File             | Goes to                 | Change                                                             |
| ---------------- | ----------------------- | ------------------------------------------------------------------ |
| `vite.config.ts` | `vite.config.ts`        | Keep the plugins the scaffolder set up when it brought others.     |
| `env-schema.ts`  | `src/env-schema.ts`     | None. The schemas start empty.                                     |
| `env.ts`         | `src/env.ts`            | None.                                                              |
| `env.example`    | `.env.example`          | None.                                                              |
| `router.ts`      | `src/router.ts`         | None. It replaces the scaffolder's `router.tsx`.                   |
| `root.tsx`       | `src/routes/__root.tsx` | Set the title. Keep the scaffolder's version of anything newer.    |
| `vercel.json`    | `vercel.json`           | Only with Vercel as the host.                                      |
| `AGENTS.md`      | `AGENTS.md`             | Fill in every `<...>` and remove the lines that are not true here. |

`router.ts` and `root.tsx` need `@tanstack/react-query`, `@tanstack/react-query-devtools` and `@tanstack/react-router-ssr-query`.
`env-schema.ts` needs `@t3-oss/env-core` and `zod`.
Copy `router.ts` and `root.tsx` before you add the linter. The scaffolder's versions fail it.

## Routes

- Routes live in `src/routes/`. A route file has two parts in this order: the exported `Route`, then the route's component as a function that is not exported.
- `src/routeTree.gen.ts` is generated and committed. Never edit it. The last CI step fails when it is stale.
- A test file in `src/routes/` is a lint error. Logic a route needs moves into a function outside that folder.

## Data

Every app has TanStack Query. `router.ts` wires it to the router and to SSR.
The loader starts a query with `context.queryClient.ensureQueryData` and the component reads it with the same `queryOptions`.
Server code runs in server functions (`createServerFn`) with a Zod schema for the input. No extra RPC layer.

## Environment

- `vite.config.ts` validates the environment before Vite runs, so a missing variable fails `pnpm build` and `pnpm dev` at the start.
- A test run skips the validation. The CI build skips it with `SKIP_ENV_VALIDATION=true`. Nothing else sets that flag.
- The steps for adding a variable are in the copied `AGENTS.md`.

## Build

- The build is `vite build` with the Nitro plugin. `vercel.json` names the framework for Vercel.
- `pnpm dev` runs `vite dev --port 3000`.
