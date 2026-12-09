package release

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const base = "# Changelog\n\n## [Unreleased]\n\n## [0.1.0] - 2026-01-01\n\n### Added\n\n- Old.\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n"

func TestDraftChangelog(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name      string
		changelog string
		entries   []entry
		want      string
	}{
		{
			name:      "fills empty unreleased in section order",
			changelog: base,
			entries:   []entry{{"Fixed", "- b"}, {"Added", "- a"}},
			want:      "# Changelog\n\n## [Unreleased]\n\n### Added\n\n- a\n\n### Fixed\n\n- b\n\n## [0.1.0] - 2026-01-01\n\n### Added\n\n- Old.\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n",
		},
		{
			name:      "appends and keeps user edits without duplicates",
			changelog: "## [Unreleased]\n\nNote.\n\n### Added\n\n- a\n- mine\n\n## [0.1.0] - 2026-01-01\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n",
			entries:   []entry{{"Added", "- a"}, {"Added", "- c"}},
			want:      "## [Unreleased]\n\nNote.\n\n### Added\n\n- a\n- mine\n- c\n\n## [0.1.0] - 2026-01-01\n\n[unreleased]: https://github.com/o/r/compare/v0.1.0...HEAD\n",
		},
		{
			name:      "no entries leaves changelog",
			changelog: base,
			want:      base,
		},
		{
			name:      "unreleased before link only",
			changelog: "## [Unreleased]\n\n[Unreleased]: https://github.com/o/r/commits/main\n",
			entries:   []entry{{"Added", "- a"}},
			want:      "## [Unreleased]\n\n### Added\n\n- a\n\n[Unreleased]: https://github.com/o/r/commits/main\n",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			got, err := draftChangelog(tt.changelog, tt.entries)
			require.NoError(t, err)
			assert.Equal(t, tt.want, got)
		})
	}
}

func TestDraftChangelogNeedsUnreleased(t *testing.T) {
	t.Parallel()

	_, err := draftChangelog("# Changelog\n", nil)
	assert.ErrorIs(t, err, errNoUnreleased)
}
