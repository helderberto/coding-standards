// Package standards ships the shared config files for Go projects.
package standards

import (
	"embed"
	"fmt"
	"os"
	"path/filepath"
)

//go:embed all:files
var files embed.FS

// Sync writes every shared config file into dir, replacing what is there.
func Sync(dir string) ([]string, error) {
	entries, err := files.ReadDir("files")
	if err != nil {
		return nil, fmt.Errorf("read embedded files: %w", err)
	}

	written := make([]string, 0, len(entries))
	for _, entry := range entries {
		data, err := files.ReadFile("files/" + entry.Name())
		if err != nil {
			return nil, fmt.Errorf("read %s: %w", entry.Name(), err)
		}
		if err := os.WriteFile(filepath.Join(dir, entry.Name()), data, 0o644); err != nil { //nolint:gosec // committed config files are meant to be world-readable
			return nil, fmt.Errorf("write %s: %w", entry.Name(), err)
		}
		written = append(written, entry.Name())
	}
	return written, nil
}
