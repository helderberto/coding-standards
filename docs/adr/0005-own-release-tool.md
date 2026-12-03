# Our own release tool: commits draft, a person edits, Keep a Changelog and SemVer decide

Every project releases the same way, with `@helderberto/release`, a package in this repo:

1. `release draft` reads the conventional commits since each package's last tag and writes them into the `[Unreleased]` section of its `CHANGELOG.md`, sorted into Keep a Changelog sections.
2. A person rewrites those entries for users, then commits.
3. `release cut` runs in CI on every push to main. The sections in `[Unreleased]` pick the [SemVer](https://semver.org/spec/v2.0.0.html) bump: Removed is major; Added, Changed and Deprecated are minor; Fixed and Security are patch. Before 1.0.0, major counts as minor. It writes the version section and compare links per [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), tags `<package>@x.y.z`, creates the GitHub Release, and publishes libraries through npm trusted publishing. An empty `[Unreleased]` releases nothing.

Publishing uses npm trusted publishing: the release job gets a short-lived OIDC token (`id-token: write`), so no `NPM_TOKEN` is stored anywhere. npm only trusts a package that already exists, so each new package is published once by hand, then given `helderberto/coding-standards` and `release.yml` as its trusted publisher. Scoped packages set `"publishConfig": { "access": "public" }`, or npm publishes them as private.

Commits alone make notes that read like a commit log; hand-written notes alone are work to start from nothing. Drafting from commits and editing gets readable notes for little effort. The tool starts from sandwright's tested `scripts/release/` and adds `draft` and many packages. It lives in this repo so the monorepo releases itself with it.

Considered: Changesets, which adds a file per change and a release PR. Also considered: semantic-release, which the libraries use today; it writes notes from commits only, and its monorepo plugins are community-kept.
