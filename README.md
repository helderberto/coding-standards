# coding-standards

Shared configs for every project I build: Node apps, React apps, React libraries and TypeScript libraries, plus Go CLIs and services. Each tool's config is its own npm package, so a project's whole setup is a few one-line files. Go projects get theirs from the [`go/`](./go/) module. To start a new project with all of this already set up, run `pnpm create @helderberto` (see [Creating projects](./docs/creating-projects.md)).

Which language fits which kind of project, and why, is in [ADR 0017](./docs/adr/0017-language-per-project-type.md).

## Packages

| Package                                                      | Presets                                                                    | Downloads                                                                                                                              |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [`@helderberto/prettier-config`](./packages/prettier-config) | one config                                                                 | [![downloads](https://img.shields.io/npm/dm/@helderberto/prettier-config)](https://www.npmjs.com/package/@helderberto/prettier-config) |
| [`@helderberto/tsconfig`](./packages/tsconfig)               | `node-app`, `node-bundled-app`, `react-app`, `react-library`, `ts-library` | [![downloads](https://img.shields.io/npm/dm/@helderberto/tsconfig)](https://www.npmjs.com/package/@helderberto/tsconfig)               |
| [`@helderberto/eslint-config`](./packages/eslint-config)     | `node-app`, `node-bundled-app`, `react-app`, `react-library`, `ts-library` | [![downloads](https://img.shields.io/npm/dm/@helderberto/eslint-config)](https://www.npmjs.com/package/@helderberto/eslint-config)     |
| [`@helderberto/vitest-config`](./packages/vitest-config)     | `node-app`, `node-bundled-app`, `react-app`, `react-library`, `ts-library` | [![downloads](https://img.shields.io/npm/dm/@helderberto/vitest-config)](https://www.npmjs.com/package/@helderberto/vitest-config)     |
| [`@helderberto/vite-config`](./packages/vite-config)         | `react-app`                                                                | [![downloads](https://img.shields.io/npm/dm/@helderberto/vite-config)](https://www.npmjs.com/package/@helderberto/vite-config)         |
| [`@helderberto/tsdown-config`](./packages/tsdown-config)     | `react-library`, `ts-library`                                              | [![downloads](https://img.shields.io/npm/dm/@helderberto/tsdown-config)](https://www.npmjs.com/package/@helderberto/tsdown-config)     |
| [`@helderberto/lefthook-config`](./packages/lefthook-config) | one config                                                                 | [![downloads](https://img.shields.io/npm/dm/@helderberto/lefthook-config)](https://www.npmjs.com/package/@helderberto/lefthook-config) |
| [`@helderberto/release`](./packages/release)                 | a CLI: draft, cut, publish                                                 | [![downloads](https://img.shields.io/npm/dm/@helderberto/release)](https://www.npmjs.com/package/@helderberto/release)                 |
| [`@helderberto/standards`](./packages/standards)             | a CLI: create, sync, check                                                 | [![downloads](https://img.shields.io/npm/dm/@helderberto/standards)](https://www.npmjs.com/package/@helderberto/standards)             |
| [`@helderberto/create`](./packages/create)                   | `pnpm create @helderberto`                                                 | [![downloads](https://img.shields.io/npm/dm/@helderberto/create)](https://www.npmjs.com/package/@helderberto/create)                   |

Each package's README shows its install command and config file.

## Start a new project

```sh
pnpm create @helderberto
```

It asks what you're building and writes a project that already follows these standards, with passing tests and CI. [Creating projects](./docs/creating-projects.md) covers each profile, what you get and how to keep a project in step.

## Set up a project by hand

Every project installs the shared packages and the tools they configure. The packages declare those tools as peer dependencies, so the project owns their versions:

```sh
npm install -D @helderberto/prettier-config @helderberto/tsconfig @helderberto/eslint-config \
  @helderberto/vitest-config @helderberto/lefthook-config \
  prettier eslint typescript vitest @vitest/coverage-v8 lefthook @types/node
```

Then add the scripts the hooks and CI call:

```json
// package.json
{
  "prettier": "@helderberto/prettier-config",
  "scripts": {
    "prepare": "lefthook install",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "lint:staged": "eslint --no-warn-ignored",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "format:staged": "prettier --write --ignore-unknown"
  }
}
```

Last, the project picks one profile and uses that preset name in every config. Some profiles add a package:

| Profile            | For                                               | Adds            |
| ------------------ | ------------------------------------------------- | --------------- |
| `node-app`         | a Node app that runs TypeScript itself            | none            |
| `node-bundled-app` | a Node app that a bundler, such as tsdown, builds | none            |
| `react-app`        | a React app built with Vite                       | `vite-config`   |
| `react-library`    | a React component or hook library                 | `tsdown-config` |
| `ts-library`       | a TypeScript library without React                | `tsdown-config` |

Each package's README holds the config file to add: `tsconfig.json`, `eslint.config.js`, `vitest.config.ts`, `lefthook.yml`, and `vite.config.ts` or `tsdown.config.ts`.

Without `"type": "module"` in `package.json`, use `.mjs` and `.mts` instead of `.js` and `.ts`.

A project overrides only what is its own, such as its import boundaries or Next.js rules.

Everything works the same with npm and pnpm; with pnpm, swap `npm install -D` for `pnpm add -D`. Use npm 11 or later, which Node 24 and 26 ship.

### Written conventions

[`agents/`](./agents/) holds what the linters can't enforce, as sections for a project's `AGENTS.md`: [`general.md`](./agents/general.md) plus the profile's file, and [`node-service.md`](./agents/node-service.md) for a long-running Node process. Claude Code reads `AGENTS.md` through a `CLAUDE.md` that contains `@AGENTS.md`.

[Testing](./docs/testing.md) explains how tests work under these standards and links the upstream guides the rules come from: Testing Library, Playwright and MSW. Unit and integration tests mock HTTP with MSW; end-to-end tests stub third parties with Playwright's `page.route`.

[`.github/`](./.github/) holds the pull request and issue templates every project copies: [`pull_request_template.md`](./.github/pull_request_template.md) and [`ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/) (bug report, feature request). A bug report and a pull request both require screenshots or other evidence. In `ISSUE_TEMPLATE/config.yml`, point the security link at the project's own repository.

## Set up a Go project

Go projects get their config from the [`go/`](./go/) module, not from npm: gofumpt and goimports format, golangci-lint lints, tests use `testing` with testify, and lefthook runs the hooks.

```sh
go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest
go tool standards sync
```

[`go/README.md`](./go/README.md) covers installing the tools, using the checks, upgrading, extending the rules and releasing.

## This repo

A pnpm workspace with one package per tool in `packages/`. Node and pnpm versions come from `.tool-versions`.

- `pnpm install` installs and builds every package. The repo formats, lints, typechecks and tests itself with its own packages.
- `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm format:check` are what CI runs on every pull request.
- New dependencies go in the `catalog` in `pnpm-workspace.yaml`, with exact versions.

To release, run `pnpm release draft`, edit each package's `CHANGELOG.md`, commit and push to `main`. [`release.yml`](./.github/workflows/release.yml) cuts the versions, tags them, publishes to npm through trusted publishing and creates the GitHub releases.

The Go module in `go/` isn't part of that: release it by pushing a `go/vX.Y.Z` tag, as [`go/README.md`](./go/README.md#release) shows.

The plan and the decisions behind each choice are in [`docs/`](./docs/README.md).

## License

[MIT License](./LICENSE) © [Helder Berto](https://github.com/helderberto)
