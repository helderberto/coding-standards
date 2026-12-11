# @helderberto/release

[![npm](https://img.shields.io/npm/v/@helderberto/release)](https://www.npmjs.com/package/@helderberto/release) [![downloads](https://img.shields.io/npm/dm/@helderberto/release)](https://www.npmjs.com/package/@helderberto/release)

Release CLI for npm and pnpm projects, single-package or monorepo: draft the changelog from commits, edit it, then cut and publish.

## Install

```sh
npm install -D @helderberto/release
npm pkg set scripts.release=release
```

`package.json` needs a `repository` URL, for the changelog links.

## Use

1. `npm run release -- draft` writes commits since the last release under `## [Unreleased]` in `CHANGELOG.md`: `feat` under Added, `fix` under Fixed, anything that isn't a Conventional Commit under Changed.
2. Edit the entries by hand and commit.
3. `npm run release -- cut` picks the next version from the entries per Keep a Changelog and SemVer, moves them under it, bumps `package.json`, commits and tags.
4. `npm run release -- publish` publishes what isn't on npm yet. In a pnpm workspace it packs with pnpm, resolving `workspace:` and `catalog:` versions, and publishes the tarball with npm.

`npm run release -- check --base origin/main` fails when the branch changes a package but its `CHANGELOG.md` lists nothing under `[Unreleased]`, unless the branch releases it. Run it on pull requests. It skips a package's `README.md`, `CHANGELOG.md`, `docs/`, `fixtures/` and tests under `src/`. To count paths outside the package's folder, list them in `package.json`: `"release": { "watch": ["agents/"] }`.

Every command takes `--dry-run`. In a monorepo, `--package <name>` limits a command to one package. `publish --otp <code>` passes a one-time password to npm.

Tags are `vX.Y.Z` in a single-package repo and `<name>@x.y.z` in a monorepo. In GitHub Actions, `cut` writes the releases to `GITHUB_OUTPUT` for a later step to create GitHub releases; [this repo's `release.yml`](https://github.com/helderberto/coding-standards/blob/main/.github/workflows/release.yml) shows how, with npm trusted publishing.
