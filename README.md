# Fabian's Skill Stack

These are the agent skills I use for my daily work.

## Skills

### User Invoked

Only you can start these by typing their name. The agent never fires them on its own.

| Skill         | Say            | What it does                                                                                                                                             |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `new-project` | `/new-project` | Sets up a new repo with my strict default setup: asks about the project, runs the stack's scaffolder, applies the rules and proves that the checks fire. |

`new-project` knows TypeScript, React and TanStack Start. For any other stack it applies the same rules with that ecosystem's tools and asks where a decision is open.

## Get Them Now

Install all skills for your user with the [skills CLI](https://skills.sh):

```bash
npx skills@latest add fneuwirth/skills -g
```

Update them later with `npx skills@latest update -g`.

## Requirements

- An authenticated [GitHub CLI](https://cli.github.com) (`gh`) and [mise](https://mise.jdx.dev) for `new-project`.
- `new-project` offers `grill-me-royale` from [mkrz/skills](https://github.com/mkrz/skills) when the idea is still open. It works without it.

## Changing a Skill

Read [`AGENTS.md`](AGENTS.md) first. `pnpm check` checks the format, the house rules and that the skills, their triggers and this page still match.

## Credits

The layout, the checks and the house rules follow [mkrz/skills](https://github.com/mkrz/skills) by Michael Kreuzmayr.
