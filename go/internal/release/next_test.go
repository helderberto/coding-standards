package release

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const sample = `# Changelog

## [Unreleased]

### Added

- New.

### Fixed

- Bug.

## [0.2.0] - 2026-12-09

### Added

- Old.

[unreleased]: https://github.com/o/r/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/o/r/compare/v0.1.1...v0.2.0
`

var day = time.Date(2027, 1, 2, 0, 0, 0, 0, time.UTC)

func TestBump(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name, current, body, want string
	}{
		{"added on 0.x", "0.2.0", "### Added\n\n- x", "0.3.0"},
		{"fixed", "0.2.0", "### Fixed\n\n- x", "0.2.1"},
		{"security", "1.4.2", "### Security\n\n- x", "1.4.3"},
		{"removed on 0.x", "0.2.0", "### Removed\n\n- x", "0.3.0"},
		{"removed on 1.x", "1.4.2", "### Removed\n\n- x", "2.0.0"},
		{"changed", "1.4.2", "### Changed\n\n- x", "1.5.0"},
		{"deprecated", "1.4.2", "### Deprecated\n\n- x", "1.5.0"},
		{"added and fixed", "1.4.2", "### Fixed\n\n- y\n\n### Added\n\n- x", "1.5.0"},
		{"breaking on 1.x", "1.4.2", "### Fixed\n\n- **Breaking:** x", "2.0.0"},
		{"breaking on 0.x", "0.4.2", "### Fixed\n\n- **Breaking:** x", "0.5.0"},
		{"first release", "0.0.0", "### Added\n\n- x", "0.1.0"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			got, ok, err := bump(tt.current, tt.body)
			require.NoError(t, err)
			assert.True(t, ok)
			assert.Equal(t, tt.want, got)
		})
	}
}

func TestBumpNothing(t *testing.T) {
	t.Parallel()

	for _, body := range []string{"", "\n", "### Added\n\n"} {
		_, ok, err := bump("0.2.0", body)
		require.NoError(t, err)
		assert.False(t, ok, body)
	}
}

func TestNextRelease(t *testing.T) {
	t.Parallel()

	got, ok, err := nextRelease(sample, day)

	require.NoError(t, err)
	require.True(t, ok)
	assert.Equal(t, "0.3.0", got.version)
	assert.Equal(t, "### Added\n\n- New.\n\n### Fixed\n\n- Bug.", got.notes)
	want := `# Changelog

## [Unreleased]

## [0.3.0] - 2027-01-02

### Added

- New.

### Fixed

- Bug.

## [0.2.0] - 2026-12-09

### Added

- Old.

[unreleased]: https://github.com/o/r/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/o/r/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/o/r/compare/v0.1.1...v0.2.0
`
	assert.Equal(t, want, got.changelog)
}

func TestNextReleaseFirst(t *testing.T) {
	t.Parallel()

	in := "## [Unreleased]\n\n### Fixed\n\n- x\n\n[unreleased]: https://github.com/o/r/commits/main\n"

	got, ok, err := nextRelease(in, day)

	require.NoError(t, err)
	require.True(t, ok)
	assert.Equal(t, "0.0.1", got.version)
	assert.Contains(t, got.changelog, "[unreleased]: https://github.com/o/r/compare/v0.0.1...HEAD\n[0.0.1]: https://github.com/o/r/releases/tag/v0.0.1\n")
}

func TestNextReleaseNoop(t *testing.T) {
	t.Parallel()

	in := "## [Unreleased]\n\n## [0.2.0] - 2026-12-09\n\n[unreleased]: https://github.com/o/r/compare/v0.2.0...HEAD\n"

	_, ok, err := nextRelease(in, day)

	require.NoError(t, err)
	assert.False(t, ok)
}

func TestNextReleaseNeedsStructure(t *testing.T) {
	t.Parallel()

	_, _, err := nextRelease("# Changelog\n", day)
	require.ErrorIs(t, err, errNoUnreleased)

	_, _, err = nextRelease("## [Unreleased]\n\n### Added\n\n- x\n\n## [0.1.0] - 2026-01-01\n", day)
	assert.ErrorIs(t, err, errNoUnreleased)
}

func TestSectionNotes(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name, tag, want string
		err             bool
	}{
		{"middle", "v0.2.0", "### Added\n\n- Old.\n", false},
		{"first of list", "v0.3.0", "### Fixed\n\n- Bug.\n", false},
		{"unknown", "v9.9.9", "", true},
		{"bad tag", "0.2", "", true},
	}
	log := "## [Unreleased]\n\n## [0.3.0] - 2027-01-02\n\n### Fixed\n\n- Bug.\n\n## [0.2.0] - 2026-12-09\n\n### Added\n\n- Old.\n\n[unreleased]: https://github.com/o/r/compare/v0.3.0...HEAD\n[0.3.0]: https://x\n"

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			got, err := sectionNotes(log, tt.tag)
			if tt.err {
				require.Error(t, err)
				return
			}
			require.NoError(t, err)
			assert.Equal(t, tt.want, got)
		})
	}
}
