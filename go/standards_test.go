package standards_test

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	standards "github.com/helderberto/coding-standards/go"
)

func TestSync(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name     string
		existing string
	}{
		{name: "writes into an empty project"},
		{name: "overwrites a stale config", existing: "version: \"1\"\n"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			dir := t.TempDir()
			if tt.existing != "" {
				require.NoError(t, os.WriteFile(filepath.Join(dir, ".golangci.yml"), []byte(tt.existing), 0o600))
			}

			written, err := standards.Sync(dir)

			require.NoError(t, err)
			assert.ElementsMatch(t, []string{".golangci.yml", "lefthook.yml"}, written)
			got, err := os.ReadFile(filepath.Join(dir, ".golangci.yml"))
			require.NoError(t, err)
			assert.Contains(t, string(got), "formatters:")
		})
	}
}
