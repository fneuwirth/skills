import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

// A small repo that passes the check: `ship-it` fires on its own and names `ask-first`,
// which only the user can start.
const fixture = {
  "skills/ship-it/SKILL.md": [
    "---",
    "name: ship-it",
    "description: Use when the user says ship it.",
    "---",
    "",
    "# Ship It",
    "",
    "Run `ask-first` when the goal is unclear.",
    "",
  ].join("\n"),
  "skills/ship-it/agents/openai.yaml": [
    "interface:",
    '  display_name: "Ship It"',
    '  short_description: "Ships the change"',
    "",
  ].join("\n"),
  "skills/ask-first/SKILL.md": [
    "---",
    "name: ask-first",
    "description: Use when invoked to ask about the goal.",
    "disable-model-invocation: true",
    "---",
    "",
    "# Ask First",
    "",
    "Ask the user about the goal.",
    "",
  ].join("\n"),
  "skills/ask-first/agents/openai.yaml": [
    "interface:",
    '  display_name: "Ask First"',
    '  short_description: "Asks about the goal"',
    "policy:",
    "  allow_implicit_invocation: false",
    "",
  ].join("\n"),
  "README.md": [
    "# Fixture",
    "",
    "| Skill | Say | What it does |",
    "| --- | --- | --- |",
    "| `ask-first` | `/ask-first` | Asks about the goal. |",
    "",
    "| Skill | Fires when | What it does |",
    "| --- | --- | --- |",
    "| `ship-it` | you say ship it | Ships the change. |",
    "",
    "Some skills call others. Install the ones they need too:",
    "",
    "- `ship-it` uses `ask-first`.",
    "",
    "## Get Them Now",
    "",
  ].join("\n"),
  "AGENTS.md": "# Skills\n",
};

// Runs the check on a copy of the fixture after `change` edited it.
const check = (change) => {
  const copy = mkdtempSync(join(tmpdir(), "check skills "));

  try {
    for (const [path, text] of Object.entries(fixture)) {
      mkdirSync(dirname(join(copy, path)), { recursive: true });
      writeFileSync(join(copy, path), text);
    }

    cpSync(join(root, "scripts"), join(copy, "scripts"), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(copy, "node_modules"));
    change(copy);

    const result = spawnSync("node", ["scripts/check-skills.mjs"], { cwd: copy, encoding: "utf8" });

    return { status: result.status, output: result.stdout + result.stderr };
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
};

const edit = (path, from, to) => (copy) => {
  const file = join(copy, path);
  const text = readFileSync(file, "utf8");

  assert.ok(text.includes(from), `${path} has no "${from}"`);
  writeFileSync(file, text.replace(from, to));
};

const append = (path, text) => (copy) => {
  appendFileSync(join(copy, path), text);
};

const passes = (name, change) =>
  test(`passes: ${name}`, () => {
    const result = check(change);

    assert.equal(result.status, 0, result.output);
  });

const fails = (name, change, message) =>
  test(`fails: ${name}`, () => {
    const result = check(change);

    assert.equal(result.status, 1, result.output);
    assert.match(result.output, message);
  });

passes("the fixture as it is, in a path with a space", () => {});

passes("a repo without skills", (copy) => {
  rmSync(join(copy, "skills"), { recursive: true });
  writeFileSync(join(copy, "README.md"), "# Fixture\n\nNo skills yet.\n");
});

passes("a quoted name", edit("skills/ship-it/SKILL.md", "name: ship-it", "name: 'ship-it'"));

passes("CRLF line endings", (copy) => {
  const file = join(copy, "skills/ship-it/SKILL.md");

  writeFileSync(file, readFileSync(file, "utf8").replaceAll("\n", "\r\n"));
});

passes(
  "a comment after the typed-only flag",
  edit(
    "skills/ask-first/SKILL.md",
    "disable-model-invocation: true",
    "disable-model-invocation: true # manual only",
  ),
);

passes(
  "a commented-out policy",
  append("skills/ship-it/agents/openai.yaml", "# allow_implicit_invocation: false\n"),
);

passes("skill names inside code fences and frontmatter are ignored", (copy) => {
  edit(
    "skills/ask-first/SKILL.md",
    "description: Use when invoked to ask about the goal.",
    "description: Use when invoked to ask about the goal (not `ship-it`).",
  )(copy);
  append(
    "skills/ask-first/SKILL.md",
    "\n```md\nExample `ship-it` fence\n```\n\n~~~\nExample `ship-it` fence\n~~~\n",
  )(copy);
});

passes("a skill uses section at the end of README", (copy) => {
  const file = join(copy, "README.md");
  const text = readFileSync(file, "utf8");

  writeFileSync(file, `${text.slice(0, text.indexOf("\n## Get Them Now"))}\n`);
});

passes("no skill uses section while no skill names another", (copy) => {
  edit("skills/ship-it/SKILL.md", "Run `ask-first` when the goal is unclear.", "Ship it.")(copy);
  edit(
    "README.md",
    "Some skills call others. Install the ones they need too:\n\n- `ship-it` uses `ask-first`.\n",
    "",
  )(copy);
});

passes(
  "a skill from another repo that is listed in externalSkills",
  append("skills/ship-it/SKILL.md", "Offer the `grill-me-royale` skill first.\n"),
);

fails(
  "a name that is not the folder name",
  edit("skills/ship-it/SKILL.md", "name: ship-it", "name: ship-its"),
  /ship-it: name is "ship-its"/,
);

for (const [name, value] of [
  ["an empty description", "''"],
  ["a null description", "null"],
  ["a comment as description", "# describe the trigger here"],
  ["an empty folded description", ">-"],
]) {
  fails(
    name,
    edit(
      "skills/ship-it/SKILL.md",
      "description: Use when the user says ship it.",
      `description: ${value}`,
    ),
    /ship-it: add a description/,
  );
}

fails(
  "a missing SKILL.md",
  (copy) => rmSync(join(copy, "skills/ask-first/SKILL.md")),
  /ask-first: SKILL\.md is missing/,
);

fails(
  "a missing openai.yaml",
  (copy) => rmSync(join(copy, "skills/ship-it/agents/openai.yaml")),
  /ship-it: agents\/openai.yaml is missing/,
);

fails(
  "an openai.yaml that is not YAML",
  (copy) => writeFileSync(join(copy, "skills/ship-it/agents/openai.yaml"), "interface: [\n"),
  /ship-it: agents\/openai.yaml is not valid YAML/,
);

fails(
  "an openai.yaml without a short_description",
  edit("skills/ship-it/agents/openai.yaml", '  short_description: "Ships the change"\n', ""),
  /ship-it: agents\/openai.yaml needs a display_name and a short_description/,
);

fails(
  "a typed-only skill that Codex may still fire",
  edit(
    "skills/ask-first/agents/openai.yaml",
    "allow_implicit_invocation: false",
    "allow_implicit_invocation: true",
  ),
  /ask-first: disable-model-invocation .* disagree/,
);

fails(
  'a missing skill named before "skill"',
  append("skills/ask-first/SKILL.md", "Use the `changelog` skill.\n"),
  /ask-first: names `changelog`, which is not a skill/,
);

fails(
  "a hyphenated name that is not in notSkills",
  append("skills/ask-first/SKILL.md", "Use `aria-label` on icon buttons.\n"),
  /to notSkills if it isn't a skill/,
);

fails(
  "a missing skill named in openai.yaml",
  append("skills/ship-it/agents/openai.yaml", "  default_prompt: 'Use `writing-code` first'\n"),
  /ship-it\/agents\/openai.yaml: names `writing-code`/,
);

fails(
  "a missing skill named in AGENTS.md",
  append("AGENTS.md", "Run `writing-code` first.\n"),
  /AGENTS.md: names `writing-code`, which is not a skill/,
);

fails(
  "a skill without a README row",
  edit("README.md", "| `ship-it` | you say ship it | Ships the change. |\n", ""),
  /README.md: `ship-it` needs one row in a skill table, found 0/,
);

fails(
  "a skill with two README rows",
  edit(
    "README.md",
    "| `ship-it` | you say ship it | Ships the change. |\n",
    "| `ship-it` | you say ship it | Ships the change. |\n| `ship-it` | again | Again. |\n",
  ),
  /README.md: `ship-it` needs one row in a skill table, found 2/,
);

fails(
  "a README row for a skill that is gone",
  append("README.md", "\n| Skill | Say |\n| --- | --- |\n| `changelog` | `/changelog` |\n"),
  /README.md: `changelog` is in a table but not in skills\//,
);

fails(
  "a skill reference missing from the README uses list",
  append("skills/ask-first/SKILL.md", "Run the `ship-it` skill afterwards.\n"),
  /README.md: list `ship-it` under `ask-first` in the skill uses list/,
);

fails(
  "a README uses entry not named in SKILL.md",
  edit(
    "README.md",
    "- `ship-it` uses `ask-first`.",
    "- `ship-it` uses `ask-first`.\n- `ask-first` uses `ship-it`.",
  ),
  /README.md: `ask-first` lists `ship-it` in the skill uses list, but ask-first\/SKILL.md does not name it/,
);

fails(
  "a duplicate skill bullet in the README uses list",
  edit(
    "README.md",
    "- `ship-it` uses `ask-first`.",
    "- `ship-it` uses `ask-first`.\n- `ship-it` uses `ask-first`.",
  ),
  /README.md: `ship-it` is listed more than once in the skill uses list/,
);

fails(
  "an unknown skill in the README uses list",
  edit("README.md", "- `ship-it` uses `ask-first`.", "- `ship-it` uses `ask-first` and `asks`."),
  /README.md: `asks` in the skill uses list is not a skill/,
);

fails(
  "an unknown skill owner in the README uses list",
  edit("README.md", "- `ship-it` uses", "- `ghost` uses"),
  /README.md: `ghost` is in the skill uses list but not in skills\//,
);

fails(
  "a missing skill uses section in README",
  edit("README.md", "Some skills call others.", "Skill links:"),
  /README.md: missing the skill uses section/,
);

test("fails: a missing SKILL.md does not add a false README uses error", () => {
  const result = check((copy) => {
    rmSync(join(copy, "skills/ship-it/SKILL.md"));
  });

  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /ship-it: SKILL\.md is missing/);
  assert.doesNotMatch(result.output, /ship-it\/SKILL\.md does not name it/);
});
