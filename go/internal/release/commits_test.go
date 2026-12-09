package release

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestEntryOf(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name   string
		commit commit
		want   entry
		ok     bool
	}{
		{"feat", commit{subject: "feat: add x"}, entry{"Added", "- add x"}, true},
		{"scoped feat", commit{subject: "feat(go): add x"}, entry{"Added", "- add x"}, true},
		{"fix", commit{subject: "fix: bug"}, entry{"Fixed", "- bug"}, true},
		{"perf", commit{subject: "perf: faster"}, entry{"Changed", "- faster"}, true},
		{"revert", commit{subject: "revert: undo"}, entry{"Changed", "- undo"}, true},
		{"untyped", commit{subject: "Tweak things"}, entry{"Changed", "- Tweak things"}, true},
		{"bang feat", commit{subject: "feat!: drop y"}, entry{"Added", "- **Breaking:** drop y"}, true},
		{"bang chore", commit{subject: "chore!: drop y"}, entry{"Changed", "- **Breaking:** drop y"}, true},
		{"footer", commit{subject: "fix: z", body: "why\n\nBREAKING CHANGE: z"}, entry{"Fixed", "- **Breaking:** z"}, true},
		{"chore skipped", commit{subject: "chore: deps"}, entry{}, false},
		{"docs skipped", commit{subject: "docs: readme"}, entry{}, false},
		{"test skipped", commit{subject: "test: more"}, entry{}, false},
		{"merge skipped", commit{subject: "Merge branch 'x'"}, entry{}, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			got, ok := entryOf(tt.commit)
			assert.Equal(t, tt.ok, ok)
			assert.Equal(t, tt.want, got)
		})
	}
}
