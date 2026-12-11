# Projects start from templates, and `sync` keeps their shared files in step

A new project starts with `pnpm create @helderberto`. It copies a template for the project's profile: the presets wired, one passing test, CI and `AGENTS.md`. The project owns those files from then on.

Files that can't extend a shared config, such as `.editorconfig` and `.npmrc`, stay owned by this repo.

`standards sync` writes them and `standards check` fails when one differs, as `go tool standards sync` does for Go ([ADR 0015](./0015-go-sync-tool.md)).

CI creates a project from every template, with pnpm and npm, and runs its checks against the shared packages built from the same commit. Dependabot, shipped in each template, keeps a project's versions current.

| We go with                   | Instead of                       | Because                                                                                   |
| ---------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------- |
| Templates copied by `create` | A template repository on GitHub  | It also copies once, but CI can't test it against an unreleased rule                      |
| Templates copied by `create` | Written setup steps alone        | Agents follow written steps unevenly                                                      |
| Dependabot in each template  | A Renovate preset from this repo | Renovate needs an app installed and a preset to maintain; Dependabot is built into GitHub |
