# Go tests use the testing package with testify

Tests use the standard `testing` package, table-driven with `t.Run`, and testify for checks: `require` stops a test when a precondition fails, `assert` checks a result. testify is the most used assertion library in Go, and its checks read like `expect()`. CLIs get end-to-end tests with `testscript`, HTTP code with `httptest`.

Considered: plain `if got != want` with `go-cmp` for diffs, which the Go team's style guide prefers and needs no dependency. It is more verbose and less common.
