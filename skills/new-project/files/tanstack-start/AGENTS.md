# <Project name>

<One or two sentences: what the product is and who uses it.>

## Product

<What the product does, in the user's own names for its parts, and the rules that apply everywhere. Only what is known.>

Use these names in code, UI and commits.

## Stack

TanStack Start (React) · TypeScript · TanStack Query · Zod · Tailwind CSS v4 · shadcn/ui · oxlint ·
oxfmt · Vitest · pnpm · mise · Vercel. Single app, no monorepo.

mise installs the tools: `mise install` once after cloning. Node's version is pinned in `mise.toml`,
pnpm's in `packageManager` in `package.json`. CI installs the same versions through mise. Vercel
does not read `mise.toml`: it deploys with the Node major version in `engines.node` in
`package.json`. Change both together: `pnpm install` fails when they differ. Vercel picks its pnpm
from the lockfile, and pnpm 10 and newer switch themselves to the version in `packageManager`.
`engines.pnpm` holds the same major version and fails the install for any other pnpm: change it
together with `packageManager`.

## Commands

| Command         | What it does                                     |
| --------------- | ------------------------------------------------ |
| `pnpm dev`      | Dev server on http://localhost:3000              |
| `pnpm check`    | Format check, lint, typecheck and tests together |
| `pnpm format`   | Format with oxfmt                                |
| `pnpm lint:fix` | Apply oxlint fixes                               |
| `pnpm test`     | Run tests once                                   |
| `pnpm build`    | Production build                                 |

Run `pnpm check` before every commit; CI runs the same steps plus the build.

## Conventions

- Routes live in `src/routes/` (file-based routing). `src/routeTree.gen.ts` is generated and
  committed: never edit it by hand.
- Import from `src` with the `~/` alias. Relative imports are a lint error.
- A route file has two parts in this order: first the exported `Route` (loader, search params,
  head), then the route's component as a function that is not exported. Components that are not a
  route's own component live in `src/components/`.
- A loader starts a query with `context.queryClient.ensureQueryData`, and the component reads it
  with the same `queryOptions`.
- Server code runs in server functions (`createServerFn`) with a Zod schema for the input. A server
  function returns an expected failure as data: `{ ok: true, value }` or `{ ok: false, error }`.
- shadcn/ui components live in `src/components/ui/`. A component added with the shadcn CLI is
  changed until it passes lint: the folder is never taken out of lint. The app is dark only.
- Formatting is defined in `.oxfmtrc.json` (double quotes, semicolons, one JSX attribute per line);
  run `pnpm format` instead of formatting by hand.
- Lint is strict on purpose: every oxlint category is an error (`oxlint.config.ts`). Fix the cause
  instead of adding disable comments. A rule is only switched off in the config, with a comment
  saying why.
- `useState` and effects (`useEffect`, `useLayoutEffect`) are banned. Derive values during render,
  keep state in the URL or loader data, use `useReducer` for local UI state and
  `useSyncExternalStore` for external stores.
- No `any`, no `as` casts (except `as const`), no `!` and no `@ts-` comments. Narrow or validate
  instead.

## Testing

<Project name> has unit tests only, written with Vitest. No integration tests and no browser tests.

- A unit test covers one small unit, such as a function or a reducer. Never something built from
  many units.
- A unit gets a test when the rest of the codebase depends on it, or when a bug in it damages the
  user's data. The number of callers alone does not decide.
- Trivial code gets no test: static markup, config values, a side helper that is used once.
- Code that holds no logic yet gets no test.
- Routes are never tested. Logic a route needs, such as a permission check its loader calls, is
  extracted into a function, and that function is tested. A test file in `src/routes/` is a lint
  error.
- Components are never rendered in a test. Their behavior lives in reducers and plain functions:
  test those.
- A bug fix in a unit that has no test comes without a test.
- Wiring is not tested, such as which loader a route runs. Check it by hand in the running app.
- Tests sit next to the code as `*.test.ts` and run in Node. `pnpm test` passes without test files.

## Environment variables

Every variable is declared in `src/env-schema.ts` (t3-env with Zod). Read it as `env.NAME` from
`~/env`. `process.env` is a lint error in every other file.

To add a variable:

1. Declare it in `src/env-schema.ts` with a Zod schema. It goes under `server` unless browser code
   reads it: then it goes under `client` and its name starts with `VITE_`. Client values are public
   and fixed at build time, so a secret is always a server variable.
2. Add it to `.env.example` with a placeholder and a comment saying where the value comes from, and
   put the real value into your local `.env`.
3. Tell the user to set it in the Vercel project settings before the change is deployed: the
   deployment fails without it. A new client variable also needs a new deployment.

How it behaves:

- A missing or invalid variable fails `pnpm build` and `pnpm dev` at the start with
  `Invalid environment variables` and logs its name: `vite.config.ts` validates the environment
  before Vite runs.
- Reading a server variable in browser code throws.
- Values arrive as strings: use `z.coerce.number()` for a number, `.optional()` or `.default()` for
  a variable that may be missing.
- Tests and CI do not depend on the environment, so neither gets fake values. Both never read
  `.env`.
  - A test run skips the validation. An unmocked `env.NAME` is normally `undefined` there, whatever
    its type says. A test that needs a value mocks the module:
    `vi.mock("~/env", () => ({ env: { … } }))`.
  - The CI build skips the check with `SKIP_ENV_VALIDATION=true` on its build step. Set that flag
    nowhere else: on Vercel it would let a deployment with a missing variable through.

## Git

- Small, focused commits with a single-line conventional commit message,
  `<type>(<scope>): <message>`, under 150 characters and without a body.
- Pick the type by the effect: a change in behavior is never a `refactor`.
- The message says why the commit was made when there is evidence for it (what the user said, an
  issue, a failing test, a reproduced bug). Without evidence it says precisely what changed.
- No vague words like "improve", "update" or "enhance".
- No `Co-Authored-By` or other attribution lines in commits or pull requests.
- Commits go straight to `main` for now. Pull requests begin once the product is in real use.
