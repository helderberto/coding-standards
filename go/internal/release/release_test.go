package release

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const seed = "# Changelog\n\n## [Unreleased]\n\n## [0.1.0] - 2026-01-01\n\n### Added\n\n- Old.\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n[0.1.0]: https://github.com/o/r/releases/tag/v0.1.0\n"

func gitIn(t *testing.T, dir string, args ...string) string {
	t.Helper()
	cmd := exec.CommandContext(t.Context(), "git", args...)
	cmd.Dir = dir
	out, err := cmd.CombinedOutput()
	require.NoError(t, err, string(out))
	return strings.TrimSpace(string(out))
}

func newRepo(t *testing.T, subjects ...string) string {
	t.Helper()
	dir := t.TempDir()
	gitIn(t, dir, "init", "-q", "-b", "main")
	gitIn(t, dir, "config", "user.name", "t")
	gitIn(t, dir, "config", "user.email", "t@example.com")
	gitIn(t, dir, "config", "commit.gpgsign", "false")
	gitIn(t, dir, "config", "tag.gpgsign", "false")
	require.NoError(t, os.WriteFile(filepath.Join(dir, "CHANGELOG.md"), []byte(seed), 0o600))
	gitIn(t, dir, "add", ".")
	gitIn(t, dir, "commit", "-q", "-m", "feat: before the tag")
	gitIn(t, dir, "tag", "v0.1.0")
	for _, s := range subjects {
		gitIn(t, dir, "commit", "-q", "--allow-empty", "-m", s)
	}
	return dir
}

func opts(dir string, out *bytes.Buffer) Options {
	return Options{Dir: dir, Out: out, Now: func() time.Time { return day }}
}

func changelogOf(t *testing.T, dir string) string {
	t.Helper()
	b, err := os.ReadFile(filepath.Join(dir, "CHANGELOG.md"))
	require.NoError(t, err)
	return string(b)
}

func TestDraft(t *testing.T) {
	t.Parallel()
	dir := newRepo(t, "feat: add x", "fix(api): bug", "chore: deps", "Tweak docs", "feat!: drop y")
	o := opts(dir, &bytes.Buffer{})

	require.NoError(t, Draft(t.Context(), o))
	first := changelogOf(t, dir)
	require.NoError(t, Draft(t.Context(), o))

	assert.Equal(t, first, changelogOf(t, dir))
	assert.Contains(t, first, "## [Unreleased]\n\n### Added\n\n- add x\n- **Breaking:** drop y\n\n### Changed\n\n- Tweak docs\n\n### Fixed\n\n- bug\n\n## [0.1.0]")
	assert.NotContains(t, first, "before the tag\n")
	assert.NotContains(t, first, "deps")
}

func TestDraftWithoutTagTakesAllCommits(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	gitIn(t, dir, "tag", "-d", "v0.1.0")

	require.NoError(t, Draft(t.Context(), opts(dir, &bytes.Buffer{})))

	assert.Contains(t, changelogOf(t, dir), "- before the tag")
}

func TestDraftDryRun(t *testing.T) {
	t.Parallel()
	dir := newRepo(t, "fix: bug")
	var out bytes.Buffer
	o := opts(dir, &out)
	o.DryRun = true

	require.NoError(t, Draft(t.Context(), o))

	assert.Equal(t, "## [Unreleased]\n\n### Fixed\n\n- bug\n\n", out.String())
	assert.Equal(t, seed, changelogOf(t, dir))
}

func TestCut(t *testing.T) {
	t.Parallel()
	dir := newRepo(t, "feat: add x")
	var out bytes.Buffer
	o := opts(dir, &out)
	o.GithubOutput = filepath.Join(t.TempDir(), "out")
	require.NoError(t, Draft(t.Context(), o))
	gitIn(t, dir, "commit", "-q", "-am", "docs: changelog")

	require.NoError(t, Cut(t.Context(), o))

	assert.Equal(t, "0.2.0\n", out.String())
	assert.Contains(t, changelogOf(t, dir), "## [Unreleased]\n\n## [0.2.0] - 2027-01-02\n\n### Added\n\n- add x\n\n## [0.1.0]")
	assert.Contains(t, changelogOf(t, dir), "[unreleased]: https://github.com/o/r/compare/v0.2.0...HEAD\n[0.2.0]: https://github.com/o/r/compare/v0.1.0...v0.2.0\n")
	assert.Equal(t, "chore(release): v0.2.0", gitIn(t, dir, "log", "-1", "--format=%s"))
	assert.Equal(t, "tag", gitIn(t, dir, "cat-file", "-t", "v0.2.0"))
	assert.Empty(t, gitIn(t, dir, "status", "--porcelain"))
	written, err := os.ReadFile(o.GithubOutput)
	require.NoError(t, err)
	assert.Equal(t, "released=true\nversion=0.2.0\ntag=v0.2.0\n", string(written))

	out.Reset()
	require.NoError(t, Cut(t.Context(), o))
	assert.Empty(t, out.String())
	written, err = os.ReadFile(o.GithubOutput)
	require.NoError(t, err)
	assert.Equal(t, "released=true\nversion=0.2.0\ntag=v0.2.0\nreleased=false\n", string(written))
}

func TestCutNoopPrintsNothing(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer

	require.NoError(t, Cut(t.Context(), opts(dir, &out)))

	assert.Empty(t, out.String())
	assert.Equal(t, seed, changelogOf(t, dir))
}

func TestCutDryRun(t *testing.T) {
	t.Parallel()
	dir := newRepo(t, "fix: bug")
	var out bytes.Buffer
	o := opts(dir, &out)
	require.NoError(t, Draft(t.Context(), o))
	drafted := changelogOf(t, dir)
	o.DryRun = true
	o.GithubOutput = filepath.Join(t.TempDir(), "out")

	require.NoError(t, Cut(t.Context(), o))

	assert.Equal(t, "0.1.1\n\n## [0.1.1] - 2027-01-02\n\n### Fixed\n\n- bug\n", out.String())
	assert.Equal(t, drafted, changelogOf(t, dir))
	assert.NoFileExists(t, o.GithubOutput)
	assert.Equal(t, "v0.1.0", gitIn(t, dir, "tag", "--list"))
}

func TestCutRefusesExistingTag(t *testing.T) {
	t.Parallel()
	dir := newRepo(t, "fix: bug")
	o := opts(dir, &bytes.Buffer{})
	require.NoError(t, Draft(t.Context(), o))
	gitIn(t, dir, "tag", "v0.1.1")

	assert.ErrorContains(t, Cut(t.Context(), o), "already exists")
}

func TestNotes(t *testing.T) {
	t.Parallel()
	dir := newRepo(t)
	var out bytes.Buffer
	o := opts(dir, &out)
	o.Tag = "v0.1.0"

	require.NoError(t, Notes(o))
	assert.Equal(t, "### Added\n\n- Old.\n", out.String())

	o.Tag = "v9.9.9"
	assert.Error(t, Notes(o))
}
