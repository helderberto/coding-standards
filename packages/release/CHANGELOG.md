# Changelog

All notable changes to @helderberto/release are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.3] - 2026-12-14

### Fixed

- `check` also ignores `CONTRIBUTING.md`, and `package.json` changes to the `prettier` and `release` fields. Before, a single-package repo needed a changelog entry when it edited its contributor guide or tool config.

## [0.2.2] - 2026-12-11

### Fixed

- `check` ignores repo tooling, which a release doesn't ship: dotfiles and `.github/`, lockfiles, `pnpm-workspace.yaml`, `tsconfig*.json`, `lefthook.yml`, `*.config.*` files, `AGENTS.md` and `CLAUDE.md`. A `package.json` change counts only when it touches more than `devDependencies`, `scripts` and `packageManager`. Before, a single-package repo needed a changelog entry for every chore.

## [0.2.1] - 2026-12-11

### Fixed

- `publish` tries every package when one fails, such as a new package without trusted publishing, then fails naming each package that didn't publish.

## [0.2.0] - 2026-12-11

### Added

- `check --base <ref>` fails when a branch changes a package's shipped files but its `CHANGELOG.md` lists nothing under `[Unreleased]`, unless the branch releases it. Run it on pull requests, so a merge always has something to release. `release.watch` in `package.json` adds paths outside the package's folder.

## [0.1.2] - 2026-12-11

### Fixed

- A single-package repo whose `pnpm-workspace.yaml` holds only settings, with no `packages:`, releases its root package. Before, `cut` and `publish` found no packages and did nothing.

## [0.1.1] - 2026-12-03

### Fixed

- The README documents install, presets and setup, with an npm version badge.

## [0.1.0] - 2026-12-03

### Added

- `release` CLI for npm and pnpm projects, single-package or monorepo.
- `draft` fills `## [Unreleased]` from Conventional Commits.
- `cut` picks the version per Keep a Changelog and SemVer, bumps, commits and tags.
- `publish` publishes what npm doesn't have yet, through trusted publishing in CI.
- `publish` hands npm the terminal, so npm can ask for 2FA, and `--otp <code>` passes a one-time password.

[unreleased]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.2.3...HEAD
[0.2.3]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.2.2...@helderberto/release@0.2.3
[0.2.2]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.2.1...@helderberto/release@0.2.2
[0.2.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.2.0...@helderberto/release@0.2.1
[0.2.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.1.2...@helderberto/release@0.2.0
[0.1.2]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.1.1...@helderberto/release@0.1.2
[0.1.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/release@0.1.0...@helderberto/release@0.1.1
[0.1.0]: https://github.com/helderberto/coding-standards/releases/tag/%40helderberto%2Frelease%400.1.0
