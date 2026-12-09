# gofumpt and goimports format Go, golangci-lint v2 lints it

Go projects use what most of the Go community uses, so the code reads like everyone else's. gofumpt, a stricter gofmt, and goimports format through `golangci-lint fmt`. golangci-lint v2 runs the standard linters plus the ones that catch real bugs: unclosed bodies, missing contexts, wrong error checks, unsafe code and outdated idioms. A `//nolint` must name the linter and give a reason.

The `comments` preset stays on, as golangci-lint v1 had it by default, so exported names don't need doc comments. gosec skips test files, where fixtures need loose file modes.

lefthook runs the same hooks as for TypeScript: format the staged files, then lint.

Considered: gofmt alone, which leaves more style choices open, and staticcheck alone, which misses the security and context linters.
