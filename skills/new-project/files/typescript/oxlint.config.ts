import { defineConfig } from "oxlint";

/*
 * Every category is an error. A rule is only switched off when it contradicts another rule or the
 * stack, and each of those exceptions says why. Oxlint adds rules to the categories over time, so
 * an upgrade can report new findings: fix them or add a reasoned exception here.
 */

export default defineConfig({
  plugins: [
    "typescript",
    "unicorn",
    "oxc",
    "import",
    "react",
    "jsx-a11y",
    "vitest",
    "promise",
    "node",
  ],
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
    pedantic: "error",
    style: "error",
    restriction: "error",
  },
  env: { builtin: true, browser: true },
  options: { typeAware: true, denyWarnings: true, reportUnusedDisableDirectives: "error" },
  settings: {
    // Lets the accessibility rules check our own components like the elements they render.
    "jsx-a11y": { components: { Button: "button" } },
  },
  ignorePatterns: ["src/routeTree.gen.ts"],
  rules: {
    // --- Imports -------------------------------------------------------------------------------
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: String.raw`^\.{1,2}(/|$)`,
            message: "Import with the ~/ alias instead of a relative path.",
          },
        ],
        paths: [
          {
            name: "react",
            importNames: ["useState"],
            message:
              "useState is banned. Derive the value during render, keep it in the URL (route search params) or in loader data, or model it with useReducer and named actions.",
          },
          {
            name: "react",
            importNames: ["useEffect", "useLayoutEffect", "useInsertionEffect"],
            message:
              "Effects are banned. Load data in route loaders, respond to user actions in event handlers, derive values during render and subscribe to external stores with useSyncExternalStore.",
          },
          {
            name: "react",
            importNames: ["forwardRef"],
            message: "React 19 passes ref as a regular prop.",
          },
          {
            name: "react",
            importNames: ["default"],
            message:
              "Import the names you need. The React namespace would bypass the banned hooks.",
          },
        ],
      },
    ],
    // One `import type` line per module, next to the value import from the same module.
    "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
    "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
    "import/max-dependencies": ["error", { max: 15, ignoreTypeImports: true }],

    // --- Type safety ---------------------------------------------------------------------------
    // No casts: `as const` and `satisfies` stay available, everything else has to be proven.
    "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    "typescript/ban-ts-comment": [
      "error",
      { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true, "ts-check": false },
    ],
    "typescript/strict-boolean-expressions": [
      "error",
      { allowString: false, allowNumber: false, allowNullableObject: true },
    ],
    "typescript/switch-exhaustiveness-check": [
      "error",
      { allowDefaultCaseForExhaustiveSwitch: false, requireDefaultForNonUnion: true },
    ],
    "typescript/no-unnecessary-condition": "error",
    "typescript/prefer-optional-chain": "error",
    "no-void": ["error", { allowAsStatement: true }],
    "no-param-reassign": ["error", { props: true }],

    // --- Code shape ----------------------------------------------------------------------------
    "func-style": ["error", "declaration", { allowTypeAnnotation: true }],
    "capitalized-comments": ["error", "always", { ignoreConsecutiveComments: true }],
    "one-var": ["error", "never"],
    "prefer-destructuring": ["error", { array: false, object: true }],
    "no-plusplus": ["error", { allowForLoopAfterthoughts: true }],
    "id-length": ["error", { min: 2, exceptions: ["_", "x", "y"] }],
    "no-magic-numbers": [
      "error",
      {
        ignore: [-1, 0, 1, 2],
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        ignoreEnums: true,
        ignoreNumericLiteralTypes: true,
        ignoreReadonlyClassProperties: true,
        ignoreTypeIndexes: true,
        enforceConst: true,
      },
    ],
    complexity: ["error", { max: 10 }],
    "max-depth": ["error", { max: 3 }],
    "max-params": ["error", { max: 3 }],
    "max-statements": ["error", { max: 15 }],
    "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
    "max-lines-per-function": ["error", { max: 80, skipBlankLines: true, skipComments: true }],
    "no-useless-assignment": "error",
    "no-unreachable-loop": "error",
    "import/export": "error",
    "promise/no-return-in-finally": "error",

    // --- React ---------------------------------------------------------------------------------
    "react/jsx-filename-extension": ["error", { allow: "as-needed", extensions: [".tsx"] }],
    // The HTML charset is spelled "utf-8".
    "unicorn/text-encoding-identifier-case": ["error", { withDash: true }],

    // --- Off: contradicts a rule we keep -------------------------------------------------------
    // Named exports only.
    "import/no-named-export": "off",
    "import/prefer-default-export": "off",
    // `null` and `undefined` are both part of React, the DOM and JSON.
    "no-undefined": "off",
    "unicorn/no-null": "off",
    // A default case would hide the missing branch from switch-exhaustiveness-check.
    "default-case": "off",
    // Vitest functions are imported, not global (prefer-importing-vitest-globals).
    "vitest/no-importing-vitest-globals": "off",
    // `toBe(true)` is stricter than `toBeTruthy()` (prefer-strict-boolean-matchers).
    "vitest/prefer-to-be-truthy": "off",
    "vitest/prefer-to-be-falsy": "off",
    // `toHaveBeenCalledOnce()` wins (prefer-called-once).
    "vitest/prefer-called-times": "off",
    // Modules may await at the top level (unicorn/prefer-top-level-await).
    "node/no-top-level-await": "off",
    // Oxfmt sorts imports.
    "sort-imports": "off",

    // --- Off: contradicts the stack ------------------------------------------------------------
    // These ban the language itself.
    "oxc/no-async-await": "off",
    "oxc/no-optional-chaining": "off",
    "oxc/no-rest-spread-properties": "off",
    "no-ternary": "off",
    // The automatic JSX runtime needs no React import.
    "react/react-in-jsx-scope": "off",
    // Tailwind styles components through className.
    "react/forbid-component-props": "off",
    // The app has one language, so text lives in the JSX.
    "react/jsx-no-literals": "off",
    // TanStack types flow through inference. Written return types would widen them.
    "typescript/explicit-function-return-type": "off",
    "typescript/explicit-module-boundary-types": "off",
    // React props and DOM types are not deeply readonly.
    "typescript/prefer-readonly-parameter-types": "off",
    // Server code needs Node modules and has to wrap callback APIs in promises.
    "import/no-nodejs-modules": "off",
    "promise/avoid-new": "off",

    // --- Off: no gain ------------------------------------------------------------------------
    // Key order carries meaning (default variant first, x before y).
    "sort-keys": "off",
    // An early `continue` keeps loops flat, like the early returns no-else-return asks for.
    "no-continue": "off",
    // Depth is not a useful measure of markup.
    "react/jsx-max-depth": "off",
    // Flags library callbacks such as `onClick={navigate}` that we cannot rename.
    "react/jsx-handler-names": "off",
    // Tests share setup through hooks, have a global timeout and always assert something
    // (vitest/expect-expect).
    "vitest/no-hooks": "off",
    "vitest/require-test-timeout": "off",
    "vitest/prefer-expect-assertions": "off",
  },
  overrides: [
    {
      // Tools load their config from the default export.
      files: ["*.config.ts"],
      rules: { "import/no-default-export": "off" },
    },
    {
      // The one file that reads the environment. Every other file imports the validated `env`
      // from it, so `process.env` stays an error there.
      files: ["src/env.ts"],
      rules: { "node/no-process-env": "off" },
    },
    {
      // The router owns route files: it hot-reloads them itself, so they can export `Route`
      // next to a component, and it names them after URL params such as `$userId`.
      // A route file reads top-down: the exported `Route` first, its component below it
      // (AGENTS.md, Conventions). So the export is not last, and `Route` names a function that
      // is declared further down. Variables and types still have to be declared before use.
      files: ["src/routes/**"],
      rules: {
        "react/only-export-components": "off",
        "unicorn/filename-case": "off",
        "import/exports-last": "off",
        "no-use-before-define": ["error", { functions: false }],
      },
    },
    {
      // No tests in the routes folder: routes are never tested. Logic a route needs is
      // extracted into a function that is tested where it lives (AGENTS.md, Testing). Every test
      // imports from vitest, so banning that import makes a test file here an error.
      files: ["src/routes/**/*.test.ts", "src/routes/**/*.test.tsx"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              {
                name: "vitest",
                message:
                  "No test files in src/routes. Extract the logic into a function outside src/routes and test that function.",
              },
            ],
          },
        ],
      },
    },
    {
      // Vite loads its config before the ~/ alias exists, so it imports the env schema by a
      // relative path.
      files: ["vite.config.ts"],
      rules: { "no-restricted-imports": "off" },
    },
    {
      // UI primitives forward the remaining props to the element they wrap.
      files: ["src/components/ui/**"],
      rules: { "react/jsx-props-no-spreading": "off" },
    },
    {
      // A describe block holds a whole file of tests, and expected values are literals.
      files: ["**/*.test.ts", "**/*.test.tsx"],
      rules: { "max-lines-per-function": "off", "no-magic-numbers": "off" },
    },
  ],
});
