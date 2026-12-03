# Docs

- [Plan](./plan.md): what gets built, in which order, and which projects move first.

## Decisions

| ADR | Decision |
|---|---|
| [0001](./adr/0001-pnpm-monorepo-one-package-per-tool.md) | A pnpm monorepo with one package per tool, named `<tool>-config` |
| [0002](./adr/0002-presets-named-by-project-profile.md) | Presets named by project profile: `node-app`, `react-app`, `react-library` |
| [0003](./adr/0003-alias-at-slash-by-default.md) | `@/*` by default, `#/*` for Node apps that run TypeScript natively |
| [0004](./adr/0004-formatting-linting-and-hooks.md) | Prettier on its own, ESLint without formatting rules, lefthook for hooks |
| [0005](./adr/0005-own-release-tool.md) | Our own release tool: commits draft, a person edits, Keep a Changelog and SemVer decide |
| [0006](./adr/0006-tsdown-for-libraries.md) | tsdown builds the libraries |
| [0007](./adr/0007-vendor-neutral-conventions.md) | Written conventions ship as `AGENTS.md`, for any agent |
