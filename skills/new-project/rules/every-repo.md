# Every Repo

These rules apply to every repo, whatever the language.
A stack file says which tool carries out each rule. Without a stack file, pick the ecosystem's standard tool.

## Strictness

- Turn on every rule group the linter has, as errors. A warning fails the run too.
- Switch a rule off only in the config, with a comment that says why. Valid reasons: it contradicts a rule that stays on, it contradicts the stack, or it brings no gain.
- Never switch a rule off with a comment in the code. An unused disable comment is an error where the linter can report it.
- Turn on the strictest settings of the compiler or type checker, including the ones outside its default strict set.
- Write out every formatter option, also where it equals today's default. Prefer the option that leaves one possible output for the same code.
- When existing code breaks a rule, change the code.
- When the reason a rule is off does not hold in this project, turn the rule back on.

## Enforcement

- Rules are enforced by lint, CI and package manager settings.
- No git hooks, no `.editorconfig` and no editor settings in the repo.
- A rule no tool can check goes into `AGENTS.md`.

## Commands

- One command named `check` runs the format check, lint, the type check and the tests, in this order.
- Formatting and lint fixes have their own commands.

## CI

- GitHub Actions runs on every push to `main` and on every pull request.
- It runs the steps of `check` one by one, then the build.
- A newer commit on the same ref cancels the running workflow.
- mise installs the tools, so CI and the local machine use the same versions.
- The install fails when the lockfile would change.
- A committed generated file that differs from a fresh one fails the run.
- CI needs no secrets and no environment values.
- Every step passes in a fresh clone, so no step depends on a file an earlier local command left behind.

## Versions

- mise pins the runtime in `mise.toml`.
- Each version is written in one place. Where a second place needs it, such as the host, a mismatch fails the install.
- Every tool and dependency starts on the latest stable version that the release-age gate of the package manager and of mise lets in.
- Never add an exclusion to that gate.

## Environment Variables

- One file declares, validates and types every variable. All other code reads from it.
- Reading the environment anywhere else is a lint error.
- A missing or invalid variable fails the build and the start of the dev server, and the error names the variable.
- Tests and CI do not depend on the environment and get no fake values.
- `.env.example` lists each variable with a placeholder and a comment that says where the value comes from. Git ignores `.env`.

## Tests

- Unit tests only. No integration tests and no browser tests.
- A unit test covers one small unit, such as a function or a reducer.
- A unit gets a test when the rest of the codebase depends on it, or when a bug in it damages the user's data. The number of callers alone does not decide.
- No test for trivial code, for code without logic, for routes or for rendered UI components.
- Logic a route or a component needs is extracted into a function, and that function is tested.
- A bug fix in a unit without a test comes without a test.
- Wiring is checked by hand in the running app.
- Tests sit next to the code. The test command passes without test files.
- A new repo has no logic yet, so it has no tests. Delete the tests the scaffolder brought.

## Git

- `.gitattributes` forces LF line endings. Copy `files/every-repo/gitattributes`.
- The first commit is a README and has the message `This is where it all begins...`.
- Every later commit is small and has a single-line conventional commit message under 150 characters, without a body.
- The message says why when there is evidence for it. Without evidence it says precisely what changed.
- No `Co-Authored-By` or other attribution lines.
- Commits go straight to `main` at the start. Pull requests begin once the product is in real use.
- The GitHub repo is private.

## Agent Instructions

- `AGENTS.md` sits at the root. `CLAUDE.md` is a symlink to it.
- It has these sections: the product and its rules, limits of outside services when there are any, stack, commands, conventions, testing, environment variables, git.
- Write only what is known. The product section stays short when the user gave one sentence. Never invent product rules or names.
- Every convention no tool checks gets a line under conventions.
- It holds what is true now, not how the project got there.
- A task that will come up again gets a numbered step list, such as adding an environment variable.
- The README holds the name, the one sentence, the stack, the setup steps and the commands.

## Layout

- The repo lives at `~/projects/<name>/repo`.
- A `notes/` folder next to it holds what does not belong in the repo. Create it only when there is something to put in.
- One app is one package. Several packages start as plain workspaces of the package manager. A build tool for monorepos comes only when builds get slow.

## Leave Out

Don't add these unless the user asks: dependency update bots, dead code finders, coverage thresholds, error tracking, security headers, analytics.
