// Command standards writes the shared Go config files into the current project.
package main

import (
	"errors"
	"fmt"
	"io"
	"os"

	standards "github.com/helderberto/coding-standards/go"
)

var errUsage = errors.New("usage: standards sync")

func main() {
	if err := run(os.Args[1:], os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(args []string, out io.Writer) error {
	if len(args) != 1 || args[0] != "sync" {
		return errUsage
	}

	written, err := standards.Sync(".")
	if err != nil {
		return err
	}
	for _, name := range written {
		fmt.Fprintf(out, "wrote %s\n", name)
	}
	return nil
}
