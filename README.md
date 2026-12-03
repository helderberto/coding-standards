# coding-standards

Shared standards for every project I build: Node apps, React apps and React libraries. Each tool's config lives in its own package, so a project's whole setup is a few one-line files.

[docs/usage.md](./docs/usage.md) sets up a project, profile by profile. The decisions are in [docs/adr/](./docs/adr/).

## Packages

| Package                        | Presets                                                |
| ------------------------------ | ------------------------------------------------------ |
| `@helderberto/eslint-config`   | `node-app`, `react-app`, `react-library`, `ts-library` |
| `@helderberto/prettier-config` | one config                                             |
| `@helderberto/tsconfig`        | `node-app`, `react-app`, `react-library`, `ts-library` |
| `@helderberto/vitest-config`   | `node-app`, `react-app`, `react-library`, `ts-library` |
| `@helderberto/vite-config`     | `react-app`                                            |
| `@helderberto/tsdown-config`   | `react-library`, `ts-library`                          |
| `@helderberto/lefthook-config` | one config                                             |
| `@helderberto/release`         | the release tool: draft, edit, cut                     |

The written conventions live in [`agents/`](./agents/), as sections for a project's `AGENTS.md`.

## One profile per project

Each project picks its kind once, and every package has a preset with that name:

| Profile         | Projects                              |
| --------------- | ------------------------------------- |
| `node-app`      | sandwright, corpore api               |
| `react-app`     | corpore web, helderberto.com          |
| `react-library` | use-clipboard-api, use-is-mounted-ref |
| `ts-library`    | maximus                               |

```ts
// eslint.config.js
import { reactLibrary } from '@helderberto/eslint-config/react-library';

export default [...reactLibrary];
```

```json
// tsconfig.json
{ "extends": "@helderberto/tsconfig/react-library.json" }
```

```json
// package.json
{ "prettier": "@helderberto/prettier-config" }
```

A project overrides only what is its own, such as corpore's import boundaries or Next.js rules.

## Docs

[docs/README.md](./docs/README.md) lists every document.
