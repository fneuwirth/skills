import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = fileURLToPath(new URL("..", import.meta.url));
const skillsDir = join(root, "skills");
const errors = [];

// Hyphenated names in backticks that are not skills.
const notSkills = ["disable-model-invocation"];

// Skills from other repos that a skill here may name. The README says where to get them.
const externalSkills = ["grill-me-royale"];

// A repo without a `skills` folder has no skills yet.
const names = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");

const object = (yaml) => {
  try {
    const value = parse(yaml);

    return typeof value === "object" && value !== null ? value : {};
  } catch {
    return null;
  }
};

// The YAML between the first two `---` lines, or null without them.
const frontmatter = (text) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);

  return match === null ? null : object(match[1]);
};

const stripFrontmatterAndCode = (text) =>
  text.replace(/^---\n[\s\S]*?\n---\n/, "").replaceAll(/(?:```[\s\S]*?```|~~~[\s\S]*?~~~)/g, "");

const filled = (value) => typeof value === "string" && value.trim() !== "";

// A backticked name before "skill", or any hyphenated backticked name.
// A missing skill sends an agent into a dead end, so a hyphenated name that
// is not a skill has to be listed in `notSkills`.
const namedSkills = (text) => [
  ...new Set(
    [
      ...text.matchAll(/`([a-z][a-z0-9-]*)` skill\b/g),
      ...text.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g),
    ]
      .map((match) => match[1])
      .filter((name) => !notSkills.includes(name)),
  ),
];

const backtickedSkills = (text) =>
  [...text.matchAll(/`([a-z][a-z0-9-]*)`/g)]
    .map((match) => match[1])
    .filter((name) => names.includes(name));

const checkNamedSkills = (label, text) => {
  for (const other of namedSkills(text)) {
    if (!names.includes(other) && !externalSkills.includes(other)) {
      errors.push(
        `${label}: names \`${other}\`, which is not a skill. Fix the name, or add it in scripts/check-skills.mjs: to externalSkills if it comes from another repo, to notSkills if it isn't a skill`,
      );
    }
  }
};

// The other skills each SKILL.md names, by skill.
const actualUses = new Map();

for (const name of names) {
  const skillPath = join(skillsDir, name, "SKILL.md");
  const yamlPath = join(skillsDir, name, "agents", "openai.yaml");

  if (!existsSync(skillPath)) {
    errors.push(`${name}: SKILL.md is missing`);
    continue;
  }

  const text = read(skillPath);
  const fields = frontmatter(text);

  if (fields === null) {
    errors.push(`${name}: SKILL.md has no valid YAML frontmatter`);
    continue;
  }

  if (fields.name !== name) {
    errors.push(`${name}: name is "${fields.name}", rename it to the folder name`);
  }

  if (!filled(fields.description)) {
    errors.push(`${name}: add a description that says when the skill fires`);
  }

  checkNamedSkills(name, text);

  actualUses.set(
    name,
    new Set(backtickedSkills(stripFrontmatterAndCode(text)).filter((other) => other !== name)),
  );

  if (!existsSync(yamlPath)) {
    errors.push(`${name}: agents/openai.yaml is missing`);
    continue;
  }

  const yamlText = read(yamlPath);
  const yaml = object(yamlText);

  if (yaml === null) {
    errors.push(`${name}: agents/openai.yaml is not valid YAML`);
    continue;
  }

  checkNamedSkills(`${name}/agents/openai.yaml`, yamlText);

  if (!filled(yaml.interface?.display_name) || !filled(yaml.interface?.short_description)) {
    errors.push(`${name}: agents/openai.yaml needs a display_name and a short_description`);
  }

  const typedOnly = fields["disable-model-invocation"] === true;
  const implicitOff = yaml.policy?.allow_implicit_invocation === false;

  if (typedOnly !== implicitOff) {
    errors.push(
      `${name}: disable-model-invocation in SKILL.md and allow_implicit_invocation in agents/openai.yaml disagree`,
    );
  }
}

const readme = read(join(root, "README.md"));
const listed = [...readme.matchAll(/^\| `([a-z][a-z0-9-]*)`\s*\|/gm)].map((match) => match[1]);

for (const name of names) {
  const rows = listed.filter((row) => row === name).length;

  if (rows !== 1) {
    errors.push(`README.md: \`${name}\` needs one row in a skill table, found ${rows}`);
  }
}

for (const name of new Set(listed)) {
  if (!names.includes(name)) {
    errors.push(`README.md: \`${name}\` is in a table but not in skills/`);
  }
}

const usesMatch = /Some skills call others\.[^\n]*\n([\s\S]*?)(?:\n## |$)/.exec(readme);
const anySkillUsesAnother = [...actualUses.values()].some((uses) => uses.size > 0);

// The uses section is only required once a skill names another one.
if (usesMatch === null && anySkillUsesAnother) {
  errors.push("README.md: missing the skill uses section");
}

if (usesMatch !== null) {
  const readmeUses = new Map();
  const bulletOwners = new Set();

  for (const rawLine of usesMatch[1].split("\n")) {
    const line = rawLine.trim();
    const bullet = /^- `([a-z][a-z0-9-]*)`(?:\s|$)/.exec(line);
    if (bullet === null) continue;

    const owner = bullet[1];
    if (!names.includes(owner)) {
      errors.push(`README.md: \`${owner}\` is in the skill uses list but not in skills/`);
      continue;
    }
    if (bulletOwners.has(owner)) {
      errors.push(`README.md: \`${owner}\` is listed more than once in the skill uses list`);
    }
    bulletOwners.add(owner);
    readmeUses.set(owner, readmeUses.get(owner) ?? new Set());

    for (const match of line.slice(bullet[0].length).matchAll(/`([a-z][a-z0-9-]*)`/g)) {
      const used = match[1];
      if (!names.includes(used)) {
        errors.push(`README.md: \`${used}\` in the skill uses list is not a skill`);
        continue;
      }
      if (used !== owner) {
        readmeUses.get(owner).add(used);
      }
    }
  }

  for (const name of names) {
    if (!actualUses.has(name)) continue;

    const expected = actualUses.get(name);
    const documented = readmeUses.get(name) ?? new Set();

    for (const used of expected) {
      if (!documented.has(used)) {
        errors.push(`README.md: list \`${used}\` under \`${name}\` in the skill uses list`);
      }
    }

    for (const used of documented) {
      if (!expected.has(used)) {
        errors.push(
          `README.md: \`${name}\` lists \`${used}\` in the skill uses list, but ${name}/SKILL.md does not name it`,
        );
      }
    }
  }
}

for (const file of ["README.md", "AGENTS.md"]) {
  checkNamedSkills(file, read(join(root, file)));
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`${names.length} skills checked`);
