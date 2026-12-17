# React

Applies to every React app, together with `stacks/typescript.md`.

## State

`useState`, `useEffect`, `useLayoutEffect`, `useInsertionEffect` and `forwardRef` are lint errors, and so is the default import of React.
Use these instead:

| Need                             | Use                                              |
| -------------------------------- | ------------------------------------------------ |
| A value computed from other data | Compute it during render                         |
| State the URL should remember    | The URL, through the router                      |
| Data from the server             | The framework's way to load data before a render |
| Local UI state                   | `useReducer` with named actions                  |
| A store outside React            | `useSyncExternalStore`                           |
| A reaction to a user action      | The event handler                                |
| A ref on a component             | The `ref` prop                                   |

There is no folder where effects are allowed. A browser API that needs a subscription lives in a module-level store that components read with `useSyncExternalStore`.

## Styling

- Tailwind CSS v4.
- oxfmt sorts the classes in `className`, `cn` and `cva`, and puts each JSX attribute on its own line.

## shadcn/ui

These are the defaults:

- The components live in `src/components/ui`.
- The primitives are Base UI.
- The icons are Tabler.
- The app is dark only.
- Buttons show the pointer cursor.

The theme belongs to the project. Propose a base color, an accent and a font that fit the product, build the preset on ui.shadcn.com/create, give the user the link and wait for their answer.
Then:

1. Run `pnpm dlx shadcn@latest init --preset <code> --base base --pointer --no-rtl --no-monorepo -y`.
2. Check that `components.json` names `tabler` as the icon library and `~/` in every alias.
3. Put the `dark` class on the `html` element. There is no theme switch.
4. Run `pnpm format`. The files init writes don't pass the format check.

Keep `src/lib/utils.ts` as init writes it, because `components.json` points at it.

A component from `pnpm dlx shadcn@latest add` fails lint. Change the component to pass:

- named exports at the end, and no export besides the component
- one `import type` line per module
- function declarations and no `forwardRef`

Never take `src/components/ui` out of lint. Only prop spreading is allowed there, and the config already says so.

## Components

- A component that is not a route's own component lives in `src/components/`.
- Components are never rendered in a test. No React Testing Library and no jsdom.
- Their behavior lives in reducers and plain functions. Those get the tests.
