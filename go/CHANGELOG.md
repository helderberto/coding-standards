# Changelog

All notable changes to github.com/helderberto/coding-standards/go are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-11

### Added

- `.golangci.yml` enables `containedctx`, `contextcheck`, `errname`, `gochecknoinits`, `nakedret`, `nilnil` and `sloglint` (no mixed key-value and attribute arguments, context methods where a context is in scope), and revive's `deep-exit` beside its default rules.

## [0.2.0] - 2026-12-09

### Added

- `go tool release` drafts the changelog from Conventional Commits (`draft`), cuts a release (`cut`: next version, changelog, commit, tag, `GITHUB_OUTPUT`) and prints a version's notes (`notes`). Every command takes `--dry-run`.

## [0.1.1] - 2026-12-09

### Fixed

- Lint and format skip `node_modules`, where JavaScript dependencies can ship `.go` files.

### Removed

- The exhaustive linter: it flags intentional partial switches, such as Bubble Tea key handlers.

## [0.1.0] - 2026-12-09

### Added

- `go tool standards sync` writes `.golangci.yml` and `lefthook.yml` into the current folder.
- golangci-lint v2 config: gofumpt and goimports format; the standard linters plus bodyclose, errorlint, exhaustive, gocritic, gosec, misspell, modernize, nilerr, noctx, nolintlint, perfsprint, revive, testifylint, thelper, tparallel, unconvert, unparam and usestdlibvars lint.
- Pre-commit hooks: golangci-lint formats staged Go files, then lints.

[unreleased]: https://github.com/helderberto/coding-standards/compare/go/v0.3.0...HEAD
[0.3.0]: https://github.com/helderberto/coding-standards/compare/go/v0.2.0...go/v0.3.0
[0.2.0]: https://github.com/helderberto/coding-standards/compare/go/v0.1.1...go/v0.2.0
[0.1.1]: https://github.com/helderberto/coding-standards/compare/go/v0.1.0...go/v0.1.1
[0.1.0]: https://github.com/helderberto/coding-standards/releases/tag/go%2Fv0.1.0
