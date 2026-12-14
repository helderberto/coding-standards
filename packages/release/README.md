# @helderberto/release

[![npm](https://img.shields.io/npm/v/@helderberto/release)](https://www.npmjs.com/package/@helderberto/release) [![downloads](https://img.shields.io/npm/dm/@helderberto/release)](https://www.npmjs.com/package/@helderberto/release)

Release npm packages from a changelog you edit: commits draft it, you edit it, and CI cuts, tags and publishes. Works for npm and pnpm, single-package or monorepo.

## Why

Release notes come from people, not commit logs. Commits only draft the entries; you rewrite them for users before they ship.

The changelog picks the version. A `Fixed` entry makes a patch, `Added` a minor, `Removed` a major, so what users read and what they install always match.

It's one CLI with no runtime dependencies and no plugins to configure. [ADR 0005](../../docs/adr/0005-own-release-tool.md) records the decision.

## How it works

```
commits ─▶ draft ─▶ you edit CHANGELOG.md ─▶ PR runs check ─▶ merge ─▶ cut ─▶ publish
```

Each section under `## [Unreleased]` asks for a version bump, and the largest wins:

| Section                               | Bump  |
| ------------------------------------- | ----- |
| `Removed`, or a `**Breaking:**` entry | major |
| `Added`, `Changed`, `Deprecated`      | minor |
| `Fixed`, `Security`                   | patch |

Before 1.0.0, a major bump counts as minor. An empty `[Unreleased]` releases nothing.

[How it works](./docs/how-it-works.md) shows the flow in diagrams and compares it with semantic-release.

## Install

```sh
npm install -D @helderberto/release
npm pkg set scripts.release=release
```

`package.json` needs a `repository` URL, for the changelog links.

## Use

1. `npm run release -- draft` writes the commits since the last release under `## [Unreleased]` in `CHANGELOG.md`.
2. Edit the entries for users and commit.
3. Merge to `main`. CI runs `cut`, then `publish`.

| Command   | What it does                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| `draft`   | Sorts commits into sections: `feat` under Added, `fix` under Fixed, `perf`, `revert` and untyped commits under Changed. |
| `cut`     | Picks the version, moves the entries under it, bumps `package.json`, commits and tags.                                  |
| `publish` | Publishes each version not on npm yet, so a rerun retries a failed publish.                                             |
| `check`   | Fails a branch that changes shipped files with nothing under `[Unreleased]`, unless the branch releases the package.    |

Every command takes `--dry-run`. `check` takes `--base <ref>`, such as `origin/main`. In a monorepo, `--package <name>` limits a command to one package. `publish --otp <code>` passes a one-time password to npm.

Tags are `vX.Y.Z` in a single-package repo and `<name>@x.y.z` in a monorepo. In a pnpm workspace, `publish` packs with pnpm, resolving `workspace:` and `catalog:` versions, and publishes the tarball with npm.

<details>
<summary>What <code>check</code> ignores</summary>

A change needs no entry when a release wouldn't ship it:

- `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `AGENTS.md`, `CLAUDE.md`, `docs/`, `fixtures/` and tests under `src/`
- Dotfiles and `.github/`, lockfiles, `pnpm-workspace.yaml`, `tsconfig*.json`, `lefthook.yml` and `*.config.*` files
- `package.json` changes limited to `devDependencies`, `scripts`, `packageManager`, `prettier` and `release`

To count paths outside a package's folder, list them in its `package.json`: `"release": { "watch": ["agents/"] }`.

</details>

## CI setup

On a push to `main`, CI runs `cut`, pushes the release commit and tag, then runs `publish`. [CI setup](./docs/ci.md) has configs for GitHub Actions, GitLab CI/CD, CircleCI and Buildkite.
