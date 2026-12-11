## Go

golangci-lint formats and lints with the shared `.golangci.yml`. Fix what it reports. A `//nolint` names the linter and gives a reason.

- Follow the community's style: [Effective Go](https://go.dev/doc/effective_go), [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) and [Organizing a Go module](https://go.dev/doc/modules/layout).
- Start flat. Binaries go in `cmd/<name>/main.go` and private packages in `internal/`. No `pkg/`, `utils`, `common` or `models` packages.
- Name packages short, lowercase and singular, after what they provide. Don't repeat the package name: `worktree.New`, not `worktree.NewWorktree`.
- Return errors, never panic for them. Add what you were doing: `fmt.Errorf("load config: %w", err)`. Wrap with `%w` only when callers may depend on the cause; at a package or API boundary, use `%v` to keep internals out of your contract.
- Handle an error once: either log it or return it, never both. The caller decides.
- Callers branch with `errors.Is` and `errors.As`, never on the message. Export a sentinel (`ErrNotFound`) or a type (`NotFoundError`) when they need to; lint enforces the names (`errname`). Never return `nil, nil`: return a sentinel error.

  ```go
  var ErrNotFound = errors.New("session not found")

  func (s *Store) Find(ctx context.Context, id string) (*Session, error) {
  	row, err := s.db.QueryRowContext(ctx, query, id)
  	if errors.Is(err, sql.ErrNoRows) {
  		return nil, ErrNotFound
  	}
  	if err != nil {
  		return nil, fmt.Errorf("find session %s: %w", id, err)
  	}
  	return row, nil
  }
  ```

- Make packages deep: a few exported names in front of a lot of unexported work. `go doc ./internal/<pkg>` shows a package's whole interface; keep it short. Split packages by concept, not by layer, and avoid both thousand-line files and many tiny packages.
- Never export a name only so tests can reach it. Test the internals from a `package <name>` test file instead.
- Accept interfaces, return structs. Declare a small interface where it's used, not next to the type that satisfies it.
- Anything that does I/O takes a `context.Context` as its first parameter. Use `exec.CommandContext` and `http.NewRequestWithContext`. Never store a context in a struct (`containedctx`), and `defer cancel()` right after `context.WithTimeout` or `WithCancel`.
- When a function needs many arguments, pass an options struct.
- No mutable package-level state and no `init()` (`gochecknoinits`). Pass dependencies in.
- Whoever starts a goroutine makes sure it stops. Use `errgroup` to run work in parallel and collect the first error.
- Log with `log/slog`: a constant message and key-value pairs, never a formatted string, and never key-value pairs mixed with `slog.Attr` (`sloglint`). Use the `*Context` methods when a context is at hand. Text handler for people, JSON for services. A CLI writes results to stdout and diagnostics to stderr.
- Keep `main` thin: it calls `run(args, out) error`, which tests call directly. Only `main` exits: no `os.Exit` or `log.Fatal` anywhere else (revive's `deep-exit`).
- Pin tools with `go get -tool` and run them with `go tool <name>`. golangci-lint comes from `.tool-versions`, as its maintainers advise.
- Before saying work is done, run `golangci-lint fmt`, `golangci-lint run` and `go test -race ./...`. CI also runs `go tool govulncheck ./...`, which reports only the known vulnerabilities your code calls, and on a schedule, since new ones appear without a code change.

## Go tests

- Use the standard `testing` package with testify. `require` stops the test when a precondition fails, and `assert` checks a result.
- Write table-driven tests with `t.Run`. Call `t.Parallel()` unless the test uses `t.Chdir` or `t.Setenv`.
- Use `t.TempDir()` and `t.Context()`. Fixtures and golden files go in `testdata/`.
- Test HTTP code with `net/http/httptest`. Test a CLI end to end with `testscript` from `github.com/rogpeppe/go-internal`.
- Fake dependencies with hand-written types that satisfy a small interface. Generate mocks with mockery only when an interface is large or a test must check calls.
- Never add a `time.Sleep` to fix a flaky test. Wait on a channel or use `testing/synctest`.
