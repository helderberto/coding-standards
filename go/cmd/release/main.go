// Command release drafts a changelog from commits, cuts a release and prints a version's notes.
package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/signal"
	"time"

	"github.com/helderberto/coding-standards/go/internal/release"
)

const usage = "usage: release draft [--dry-run] | release cut [--dry-run] | release notes vX.Y.Z [--dry-run]"

var errUsage = errors.New(usage)

type env struct {
	Dir    string
	Now    func() time.Time
	Out    io.Writer
	Getenv func(string) string
}

func main() {
	os.Exit(execute())
}

func execute() int {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	e := env{Dir: ".", Now: time.Now, Out: os.Stdout, Getenv: os.Getenv}
	err := run(ctx, os.Args[1:], e)
	if err == nil {
		return 0
	}
	fmt.Fprintln(os.Stderr, "release:", err)
	if errors.Is(err, errUsage) {
		return 2
	}
	return 1
}

func run(ctx context.Context, args []string, e env) error {
	if len(args) == 0 {
		return errUsage
	}
	command, args := args[0], args[1:]
	opts := release.Options{Dir: e.Dir, Now: e.Now, Out: e.Out, GithubOutput: e.Getenv("GITHUB_OUTPUT")}
	var positional []string
	for _, a := range args {
		switch {
		case a == "--dry-run":
			opts.DryRun = true
		case len(a) > 0 && a[0] == '-':
			return errUsage
		default:
			positional = append(positional, a)
		}
	}
	switch {
	case command == "draft" && len(positional) == 0:
		return release.Draft(ctx, opts)
	case command == "cut" && len(positional) == 0:
		return release.Cut(ctx, opts)
	case command == "notes" && len(positional) == 1:
		opts.Tag = positional[0]
		return release.Notes(opts)
	}
	return errUsage
}
