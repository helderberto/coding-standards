# Projects start from templates, and `sync` keeps their shared files in step

A new project starts with `pnpm create @helderberto`, which copies a template for its profile: the presets wired, one passing test, CI and `AGENTS.md`. The project owns those files from then on. Files that can't extend a shared config, such as `.editorconfig` and `.npmrc`, are owned by this repo instead: `standards sync` writes them and `standards check` fails when one differs, as `go tool standards sync` does for Go ([ADR 0015](./0015-go-sync-tool.md)).

CI creates a project from every template, with pnpm and npm, and runs its checks against the shared packages built from the same commit. Dependabot, shipped in each template, keeps a project's versions current.

Considered: a template repository on GitHub, which copies once and can't be tested against an unreleased rule; written setup steps alone, which agents follow unevenly; and a Renovate preset shared from this repo, which needs an app installed and a config to maintain, where Dependabot is built into GitHub.
