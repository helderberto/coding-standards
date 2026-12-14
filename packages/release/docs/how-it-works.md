# How it works

`CHANGELOG.md` drives every release. Commits draft it, a person edits it, and CI turns what it lists into a version, a tag and an npm publish.

## The flow

A change reaches npm in two halves: the branch adds a changelog entry, and the merge to `main` releases it.

```mermaid
flowchart LR
  subgraph branch[On a branch]
    A[Commits] --> B[release draft]
    B --> C[Edit CHANGELOG.md]
    C --> D[Pull request]
    D --> E{release check}
  end
  subgraph ci[CI on main]
    F[release cut] --> G[Push commit and tag]
    G --> H[release publish]
    H --> I[GitHub release]
  end
  E -- passes --> M[Merge] --> F
  E -- no entry --> C
```

`check` keeps a shipped change from merging without an entry. `cut` finds nothing to release when `[Unreleased]` is empty, so a docs or tooling merge passes through CI without a release.

## Picking the version

`cut` reads the section headings under `## [Unreleased]`. Each one asks for a bump, and the largest wins.

```mermaid
flowchart TD
  U[Sections under Unreleased] --> R{Removed, or a Breaking entry?}
  R -- yes --> MAJ[major]
  R -- no --> A{Added, Changed or Deprecated?}
  A -- yes --> MIN[minor]
  A -- no --> F{Fixed or Security?}
  F -- yes --> PAT[patch]
  F -- no --> N[No release]
  MAJ -. before 1.0.0 .-> MIN
```

Commit types only matter to `draft`, which sorts them into sections: `feat` under Added, `fix` under Fixed, `perf`, `revert` and untyped commits under Changed. Other types, such as `chore` and `docs`, add nothing. A `!` or a `BREAKING CHANGE:` footer adds a `**Breaking:**` entry.

## What `cut` writes

Take a package at 1.4.2 with this changelog:

```md
## [Unreleased]

### Added

- `retry` takes a `signal` to stop early.

### Fixed

- `debounce` keeps the last call's arguments.
```

Added beats Fixed, so `cut` releases 1.5.0. It moves the entries under a dated heading, keeps an empty `[Unreleased]` for the next change, and updates the compare links:

```md
## [Unreleased]

## [1.5.0] - 2026-12-14

### Added

- `retry` takes a `signal` to stop early.

### Fixed

- `debounce` keeps the last call's arguments.
```

It sets `"version": "1.5.0"` in `package.json`, commits both files as `chore(release): v1.5.0` and tags `v1.5.0`. In a monorepo the commit and tag name the package: `@scope/name@1.5.0`.

## Compared with semantic-release

Both release from `main` on every push. They differ in what decides the version and who writes the notes.

|                      | semantic-release                                                           | @helderberto/release                          |
| -------------------- | -------------------------------------------------------------------------- | --------------------------------------------- |
| Version from         | commit types                                                               | changelog sections                            |
| Release notes        | generated from commit subjects                                             | drafted from commits, then edited by a person |
| Changelog            | appended by a plugin, read-only                                            | Keep a Changelog file you edit                |
| See the next version | only after it releases                                                     | in the PR, under `[Unreleased]`               |
| Configuration        | a plugin list in `release.config.*` or `package.json`                      | none                                          |
| Dependencies         | about 480 packages with the usual plugins, including a bundled copy of npm | none                                          |
| Monorepos            | community plugins                                                          | built in                                      |
| Guard on PRs         | none                                                                       | `release check`                               |

A wrong commit type ships a wrong version with semantic-release, and fixing it needs another release. Here the version is in the diff, so a reviewer catches it before merge.

To move over:

1. Remove semantic-release, its plugins and its config.
2. Add `## [Unreleased]` above the latest entry in `CHANGELOG.md`, and an `[unreleased]: <repo>/compare/v<latest>...HEAD` link at the bottom. Older entries stay as they are.
3. Swap the CI step for the commands in [CI setup](./ci.md).
4. Confirm the latest tag is `v<version in package.json>`. `cut` releases from there.
