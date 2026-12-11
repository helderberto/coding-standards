# Docs

How the coding standards are planned and why each choice was made. Start with the plan, then read the decision behind any part you want to change.

## Start here

- [Creating projects](./creating-projects.md): start a new project with `pnpm create @helderberto` or `npm create @helderberto`, pick a profile, and keep it in step.
- [Root README](../README.md): set up a project by hand, and how this repo works. Each package README shows its own config.
- [Plan](./plan.md): every settled decision in one table, the build order, the order projects move over, and what to check before building.
- [Testing](./testing.md): how tests work, why MSW mocks HTTP in unit and integration tests and `page.route` in end-to-end tests, and which rules lint enforces.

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
| [0012](./adr/0012-go-formatting-and-linting.md)             | gofumpt and goimports format Go, golangci-lint v2 lints it                              |
| [0013](./adr/0013-go-tests-with-testify.md)                 | Go tests use the `testing` package with testify                                         |
| [0014](./adr/0014-go-fakes-then-mockery.md)                 | Hand-written fakes, and mockery when a fake gets heavy                                  |
| [0015](./adr/0015-go-sync-tool.md)                          | A Go module ships the config files; `go tool standards sync` writes them                |
| [0016](./adr/0016-go-skips-param-and-file-limits.md)        | Go code has no limits on parameter count or file length                                 |
| [0017](./adr/0017-language-per-project-type.md)             | TypeScript by default, Go for binaries                                                  |
| [0019](./adr/0019-testing-best-practices-lint-rules.md)     | Lint rules from Testing Library, Playwright and MSW guidance                            |
| [0020](./adr/0020-playwright-allows-raw-locators.md)        | Playwright specs may use `page.locator()`; `no-raw-locators` is dropped                 |
| [0021](./adr/0021-node-and-react-best-practices.md)         | Node presets check promises with types; React presets add four `@eslint-react` rules    |
| [0022](./adr/0022-go-best-practices-linters.md)             | Go linters from the Go style guides, and govulncheck in CI                              |
| [0023](./adr/0023-named-props-interfaces.md)                | React components type their props with a named interface                                |
| [0023](./adr/0023-create-sync-and-check.md)                 | Projects start from templates; `sync` keeps their shared files in step                  |
| [0024](./adr/0024-node-app-express-shell-orpc-contract.md)  | `node-app` serves a versioned oRPC contract inside an Express shell                     |

New records go in `adr/` as `NNNN-<slug>.md`, added to this table.
