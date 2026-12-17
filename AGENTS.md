# Skills

How to change the skills in this repo.

## Layout

Each skill is a folder in `skills/` with the name of the skill.
It holds a `SKILL.md` with `name` and `description` in the frontmatter, and an `agents/openai.yaml` with a `display_name` and a `short_description` under `interface`.
Files the skill copies or reads on demand sit in the same folder.
Files a skill copies into other repos as they are go under `files/` in that folder. The formatter skips them, because they follow the config of the repo they land in.
A skill that only the user can start has `disable-model-invocation: true` in `SKILL.md` and `allow_implicit_invocation: false` under `policy` in `agents/openai.yaml`.

List every skill once in `README.md`, in one of two tables under "Skills":

- "User Invoked" for skills only the user can start, with the columns Skill, Say and What it does.
- "Model Invoked" for skills the agent loads on its own, with the columns Skill, Fires when and What it does.

The first column holds the skill name in backticks.
When a skill names another skill, add a list below the tables that starts with the sentence "Some skills call others." and has one bullet per skill, in the form "`a` uses `b` and `c`.".

## Before You Write

A lesson needs two cases before it becomes a rule. A rule written from one bad session only fits that session.
If lint, a type or a script can enforce it, put it there and not into a skill.
Change a skill in its own commit, never in the middle of another task.
Say in the commit what happened that made the rule necessary (e.g. "since GitHub rejected a longer push").

## Writing

Tell the agent what to do. Give the reason only where it has to judge.
Cut every sentence the model follows anyway.
A description says when the skill fires, not how it works. Change it in the same commit as the body.
Name another skill instead of repeating its rules.
Never set a limit without saying what wins when it's hit.
Write short plain sentences, the conclusion first and no em dashes.
Write one sentence per line. The formatter keeps the line breaks.

## Commands

mise installs Node and pnpm: run `mise install` once after cloning, then `pnpm install`.

| Command       | What it does                                              |
| ------------- | --------------------------------------------------------- |
| `pnpm check`  | Format check, house rules, skill check and tests together |
| `pnpm format` | Format with oxfmt                                         |
| `pnpm test`   | Run the tests of the skill check                          |

## Checks

Run `pnpm check` before you commit. CI runs the same command.
It checks the format, the house rules and `scripts/check-skills.mjs`, which fails when:

- a skill's `name` is not its folder name
- a skill has no description or no `agents/openai.yaml`
- an `agents/openai.yaml` has no `display_name` or no `short_description`
- `disable-model-invocation` in the skill and `allow_implicit_invocation` in `agents/openai.yaml` disagree
- a skill, its `agents/openai.yaml`, `README.md` or this file names a skill that doesn't exist. Every hyphenated name in backticks counts as a skill, unless the script lists it in `externalSkills` (a skill from another repo) or in `notSkills`
- the tables in `README.md` don't list every skill in `skills/` exactly once
- the skill uses list in `README.md` doesn't match the skills named in each `SKILL.md`

The house rule is: no em dashes in Markdown.
A rule is only switched off in the config, with a comment saying why.

## Git

- Small, focused commits with a single-line conventional commit message, `<type>(<scope>): <message>`, under 150 characters and without a body.
- The message says why the commit was made when there is evidence for it. Without evidence it says precisely what changed.
- No vague words like "improve", "update" or "enhance".
- No `Co-Authored-By` or other attribution lines in commits or pull requests.
