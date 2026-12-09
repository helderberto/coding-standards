# github.com/helderberto/coding-standards/go

Shared config for Go projects: CLIs, TUIs, crawlers and small web services. It follows what most of the Go community uses:

- **Formatting:** gofumpt and goimports, through `golangci-lint fmt`
- **Linting:** golangci-lint v2: the standard linters plus bug-catching ones (unclosed bodies, missing contexts, error checks, gosec, modernize)
- **Tests:** the `testing` package with testify, `testscript` for CLIs end to end
- **Mocks:** hand-written fakes, and mockery when a fake gets heavy
- **Hooks:** lefthook formats and lints on commit

It's a Go module, not an npm package. Go has no package registry: a git tag is the release, and Go's module proxy serves it. The npm release tool only sees `packages/*`, so it never publishes this folder.

## Install

Pin Go and golangci-lint in the project's `.tool-versions`. golangci-lint's maintainers advise installing its binary, not building it through `go`:

```
golang 1.27.4
golangci-lint 2.15.0
```

Then add the tools to `go.mod`:

```sh
go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest
go get -tool github.com/evilmartians/lefthook/v2@latest
```

testify is a library the tests import, so it's a plain dependency:

```sh
go get github.com/stretchr/testify@latest
```

Add mockery only when a project generates mocks:

```sh
go get -tool github.com/vektra/mockery/v3@latest
```

`go get -tool` records each tool in `go.mod`, the way npm records a dev dependency. `go tool <name>` runs it at that version.

## Use

Write the config files, then install the hooks:

```sh
go tool standards sync
go tool lefthook install
```

`sync` writes `.golangci.yml` and `lefthook.yml` into the current folder, replacing what is there. Commit both.

Copy [`agents/go.md`](../agents/go.md) into the project's `AGENTS.md`, after [`agents/general.md`](../agents/general.md).

Every check is a plain command:

```sh
golangci-lint fmt        # format
golangci-lint run        # lint
go test -race ./...      # test
```

Most Go projects name them in a `Makefile`:

```make
.PHONY: fmt lint test

fmt:
	golangci-lint fmt

lint:
	golangci-lint run

test:
	go test -race ./...
```

## Upgrade

```sh
go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest
go tool standards sync
```

Review the diff, fix what the new rules report, and commit.

## Extend

golangci-lint can't extend a shared config, so a project doesn't edit `.golangci.yml`: the next `sync` overwrites it.

- **One finding is wrong:** silence that line with the linter's name and a reason: `//nolint:gosec // fixture files are world-readable`. `nolintlint` rejects a `//nolint` without both.
- **A rule is wrong for every project:** change it here, in [`files/.golangci.yml`](./files/.golangci.yml), and release.
- **A new shared file:** add it to [`files/`](./files/). `sync` writes every file in that folder. Add it to the expected list in `standards_test.go` first.
- **Anything a project owns**, such as its `Makefile`, `.goreleaser.yaml` or `.mockery.yml`, stays in the project.

A changed decision gets a new record in [`docs/adr/`](../docs/adr/).

## Release

After the change is merged to `main`, tag it:

```sh
git tag go/v0.1.0
git push origin go/v0.1.0
```

The `go/` prefix ties the tag to this folder's module. Use SemVer: a minor version for a new linter or file, a patch for a fix. The release tool and `release.yml` only publish npm packages, so they don't touch Go.

## Develop

Inside `go/`:

```sh
golangci-lint run --config files/.golangci.yml
golangci-lint fmt --config files/.golangci.yml
go test -race ./...
```

The module lints itself with the config it ships. CI runs the same three on every pull request.
