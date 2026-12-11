package main

import (
	"fmt"
	"io"
	"os"
)

func main() {
	if err := run(os.Args[1:], os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(args []string, out io.Writer) error {
	name := "world"
	if len(args) > 0 {
		name = args[0]
	}
	_, err := fmt.Fprintf(out, "hello, %s\n", name)
	return err
}
