# Go linters from the Go style guides

The shared `.golangci.yml` adds the linters that enforce advice from Go Code Review Comments, the Go blog, Google's and Uber's style guides:

- `errname`: sentinels are `ErrX`, error types `XError`, so callers find what to match with `errors.Is` and `errors.As`.
- `nilnil`: no `nil, nil`; a missing value is a sentinel error.
- `containedctx` and `contextcheck`: a context is passed, never stored, and never dropped along a call chain.
- `gochecknoinits`: no `init()`, which hides setup from callers and tests.
- revive's `deep-exit`: only `main` exits, so every other function can be tested.
- `sloglint`: structured logs never mix key-value pairs with `slog.Attr`, and use the context methods where a context is in scope.
- `nakedret`: no naked returns in long functions.

govulncheck runs in CI and on a schedule. It reports only the vulnerabilities the code calls, which gosec doesn't check.

Each linter ran against grove and this module before release, with no findings, and against a sample with each mistake, which it caught.

Considered: `gochecknoglobals`, which flags sentinel errors and compiled regexps unless each project keeps an allowlist. The ban on mutable package state stays guidance.
