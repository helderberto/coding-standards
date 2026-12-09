# Docs

How the coding standards are planned and why each choice was made. Start with the plan, then read the decision behind any part you want to change.

## Start here

- [Root README](../README.md): set up a project, and how this repo works. Each package README shows its own config.
- [Plan](./plan.md): every settled decision in one table, the build order, the order projects move over, and what to check before building.

## Decisions

Each record is short: the decision, why, and what was considered instead. To change a decision, write a new record that replaces the old one.

| ADR                                                         | Decision                                                                                |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [0001](./adr/0001-pnpm-monorepo-one-package-per-tool.md)    | A pnpm monorepo with one package per tool, named `<tool>-config`                        |
| [0002](./adr/0002-presets-named-by-project-profile.md)      | Presets named by project profile: `node-app`, `react-app`, `react-library`              |
| [0003](./adr/0003-alias-at-slash-by-default.md)             | `@/*` by default, `#/*` for Node apps that run TypeScript natively                      |
| [0004](./adr/0004-formatting-linting-and-hooks.md)          | Prettier on its own, ESLint without formatting rules, lefthook for hooks                |
| [0005](./adr/0005-own-release-tool.md)                      | Our own release tool: commits draft, a person edits, Keep a Changelog and SemVer decide |
| [0006](./adr/0006-tsdown-for-libraries.md)                  | tsdown builds the libraries                                                             |
| [0007](./adr/0007-vendor-neutral-conventions.md)            | Written conventions ship as `AGENTS.md`, for any agent                                  |
| [0008](./adr/0008-ts-library-profile.md)                    | A fourth profile, `ts-library`, for TypeScript libraries without React                  |
| [0009](./adr/0009-node-bundled-app-profile.md)              | A fifth profile, `node-bundled-app`, for Node apps a bundler builds                     |
| [0010](./adr/0010-testing-library-lint-rules.md)            | Testing Library rules lint React tests                                                  |
| [0011](./adr/0011-vitest-playwright-and-a11y-lint-rules.md) | Vitest, Playwright and a11y rules move into the presets                                 |

New records go in `adr/` as `NNNN-<slug>.md`, added to this table.
