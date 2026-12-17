---
name: new-project
description: Use when invoked to set up a new repo with the user's strict default setup.
disable-model-invocation: true
---

# New Project

Set up a new repo with the decisions the user already made, so they don't make them again.

Strictness comes first. When a default, a library or a scaffold conflicts with a strict rule, the strict rule wins.
Never loosen a rule, add a disable comment or skip a check to get something working. Fix the cause, or ask the user.

## Read First

Read `rules/every-repo.md`. It applies to every stack.
Read the file in `stacks/` for each part of the chosen stack, such as `stacks/typescript.md`, `stacks/react.md` and `stacks/tanstack-start.md`.
A stack file names the files to copy from `files/`. Copy them as they are and change only what the stack file says.

## Ask

Ask in one round. Skip every question the user already answered.

- The name, and one sentence on what the project is and who uses it.
- The stack. Recommend one that fits when the user has none.
- One app or several packages.
- Where it gets hosted, when the stack file names no default.

When the idea, the name or the scope is still open, offer the `grill-me-royale` skill first. Don't offer it when the user knows them.

Then list the defaults that apply to this project, one line each, and ask whether one should differ.
The strict rules are not on that list. They always apply.

## Build

1. Create `~/projects/<name>/repo` and run `git init -b main` in it.
2. When git has no global identity, set one for this repo: the user's name and `<id>+<login>@users.noreply.github.com`, with the values from `gh api user`.
3. Make the first commit: a README with the name and the one sentence. Its message is exactly `This is where it all begins...`.
4. Run the stack's official scaffolder in a folder next to the repo and copy the result in. Keep the README from step 3.
5. Remove what the scaffolder brought that the rules don't want, install, and commit the scaffold with its lockfile and its generated files.
6. Pin the versions. Run `mise trust` once, because mise ignores a new `mise.toml` until then.
7. Apply `rules/every-repo.md` and the stack files in this order: formatter, type checker, linter, tests, the `check` command, environment variables, the stack's own parts, CI.
8. Replace the scaffolder's sample page with the name and the one sentence.
9. Write the README and `AGENTS.md`, and link `CLAUDE.md` to it.

Commit each topic on its own. Code that breaks a new rule is fixed in the commit that adds the rule.

Take every version from a lookup, never from memory or from the files you copy.
Use the latest stable version the release-age gate of pnpm and mise lets in. Never add an exclusion to that gate.
A package without a stable release gets what its `latest` tag points at.

## Prove

The setup is done when all of this holds:

- The check command and the build pass.
- Every CI step passes in a fresh clone of the repo, run in the workflow's order with the workflow's `env`.
- The strict rules fire. Add a scratch file with one violation each for the formatter, the linter and the type checker, see each check fail, then delete the file.
- A missing required environment variable fails the build and names the variable. Add one for the test and remove it again.

## Publish

Ask once, then create a private GitHub repo with `gh repo create <name> --private --source . --push`.
Wait for the CI run and fix what fails.

## Report

Tell the user:

- what is set up, by topic
- every default you changed and every rule you switched off or changed beyond the copied config, with the reason
- what you could not verify
- what only they can do, such as settings at the host

## New Stack

A part of the stack without a file in `stacks/` has no decisions yet.
Apply `rules/every-repo.md` with the strictest settings its standard tools offer.
Tell the user which tool stands in for which rule before you configure it.
Ask about every choice that changes how they write code each day, such as formatter style or a framework option. Ask them in one round with a recommendation each.

A framework has needs the copied files don't know: files it loads by name, files it generates, files it rewrites.
Give each need the narrowest exception that works, in the config, with its reason.

When the project passes its checks, offer to add the stack to this skill: a file in `stacks/` with the decisions and the finished config files under `files/`.
The skill's source is the user's `fneuwirth/skills` repo on GitHub. Change it there, never in the installed copy.
