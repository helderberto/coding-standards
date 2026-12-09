package main

import (
	"bytes"
	"os"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestRunSyncWritesIntoWorkingDir(t *testing.T) {
	dir := t.TempDir()
	t.Chdir(dir)
	var out bytes.Buffer

	err := run([]string{"sync"}, &out)

	require.NoError(t, err)
	assert.Contains(t, out.String(), "wrote .golangci.yml")
	assert.FileExists(t, ".golangci.yml")
	_, err = os.Stat("lefthook.yml")
	assert.NoError(t, err)
}

func TestRunRejectsUnknownCommand(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name string
		args []string
	}{
		{name: "no command"},
		{name: "unknown command", args: []string{"nope"}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			err := run(tt.args, &bytes.Buffer{})
			assert.ErrorContains(t, err, "usage: standards sync")
		})
	}
}
