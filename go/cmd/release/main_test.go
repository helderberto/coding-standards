package main

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const seed = "# Changelog\n\n## [Unreleased]\n\n### Fixed\n\n- bug\n\n## [0.1.0] - 2026-01-01\n\n### Added\n\n- Old.\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n[0.1.0]: https://github.com/o/r/releases/tag/v0.1.0\n"

func gitIn(t *testing.T, dir string, args ...string) {
	t.Helper()
	cmd := exec.CommandContext(t.Context(), "git", args...)
	cmd.Dir = dir
	out, err := cmd.CombinedOutput()
	require.NoError(t, err, string(out))
}

func newRepo(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	gitIn(t, dir, "init", "-q", "-b", "main")
	gitIn(t, dir, "config", "user.name", "t")
	gitIn(t, dir, "config", "user.email", "t@example.com")
	gitIn(t, dir, "config", "commit.gpgsign", "false")
	gitIn(t, dir, "config", "tag.gpgsign", "false")
	require.NoError(t, os.WriteFile(filepath.Join(dir, "CHANGELOG.md"), []byte(seed), 0o600))
	gitIn(t, dir, "add", ".")
	gitIn(t, dir, "commit", "-q", "-m", "fix: bug")
	gitIn(t, dir, "tag", "v0.1.0")
	return dir
}

func testEnv(dir string, out *bytes.Buffer, vars map[string]string) env {
	return env{
		Dir:    dir,
		Now:    func() time.Time { return time.Date(2027, 1, 2, 0, 0, 0, 0, time.UTC) },
		Out:    out,
		Getenv: func(k string) string { return vars[k] },
	}
}

func TestRunCutWritesGithubOutput(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer
	outputFile := filepath.Join(t.TempDir(), "github-output")

	err := run(t.Context(), []string{"cut"}, testEnv(dir, &out, map[string]string{"GITHUB_OUTPUT": outputFile}))

	require.NoError(t, err)
	assert.Equal(t, "0.1.1\n", out.String())
	written, err := os.ReadFile(outputFile)
	require.NoError(t, err)
	assert.Equal(t, "released=true\nversion=0.1.1\ntag=v0.1.1\n", string(written))
}

func TestRunCutDryRun(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer

	err := run(t.Context(), []string{"cut", "--dry-run"}, testEnv(dir, &out, nil))

	require.NoError(t, err)
	assert.Equal(t, "0.1.1\n\n## [0.1.1] - 2027-01-02\n\n### Fixed\n\n- bug\n", out.String())
}

func TestRunNotes(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer

	err := run(t.Context(), []string{"notes", "v0.1.0"}, testEnv(dir, &out, nil))

	require.NoError(t, err)
	assert.Equal(t, "### Added\n\n- Old.\n", out.String())
}

func TestRunDraftDryRun(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer

	err := run(t.Context(), []string{"draft", "--dry-run"}, testEnv(dir, &out, nil))

	require.NoError(t, err)
	assert.Contains(t, out.String(), "## [Unreleased]")
}

func TestRunUsageErrors(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name string
		args []string
	}{
		{"no command", nil},
		{"unknown command", []string{"nope"}},
		{"unknown flag", []string{"cut", "--force"}},
		{"notes without tag", []string{"notes"}},
		{"cut with positional", []string{"cut", "v1.0.0"}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			err := run(t.Context(), tt.args, testEnv(t.TempDir(), &bytes.Buffer{}, nil))
			assert.ErrorIs(t, err, errUsage)
		})
	}
}
