package release

import (
	"errors"
	"regexp"
	"slices"
	"strings"
)

var (
	errNoUnreleased = errors.New("CHANGELOG.md needs a ## [Unreleased] section and an [unreleased]: link")
	unreleasedBlock = regexp.MustCompile(`(?i)## \[unreleased\]\n((?s:.*?))(?:\n## \[|\n\[unreleased\]:)`)
	sectionOrder    = []string{"Added", "Changed", "Deprecated", "Removed", "Fixed", "Security"}
)

type section struct {
	name    string
	content string
}

func parseSections(body string) (string, []section) {
	parts := regexp.MustCompile(`(?m)^### `).Split(body, -1)
	sections := make([]section, 0, len(parts)-1)
	for _, part := range parts[1:] {
		name, content, _ := strings.Cut(part, "\n")
		sections = append(sections, section{strings.TrimSpace(name), strings.TrimSpace(content)})
	}
	return strings.TrimSpace(parts[0]), sections
}

func rank(name string) int {
	if i := slices.Index(sectionOrder, name); i >= 0 {
		return i
	}
	return len(sectionOrder)
}

func addEntry(sections []section, e entry) []section {
	for i, s := range sections {
		if s.name == e.section {
			sections[i].content = strings.TrimSpace(s.content + "\n" + e.line)
			return sections
		}
	}
	return append(sections, section{e.section, e.line})
}

func hasLine(sections []section, line string) bool {
	for _, s := range sections {
		if slices.Contains(strings.Split(s.content, "\n"), line) {
			return true
		}
	}
	return false
}

func draftChangelog(changelog string, entries []entry) (string, error) {
	m := unreleasedBlock.FindStringSubmatchIndex(changelog)
	if m == nil {
		return "", errNoUnreleased
	}
	prefix, sections := parseSections(changelog[m[2]:m[3]])
	for _, e := range entries {
		if !hasLine(sections, e.line) {
			sections = addEntry(sections, e)
		}
	}
	slices.SortStableFunc(sections, func(a, b section) int { return rank(a.name) - rank(b.name) })

	var blocks []string
	if prefix != "" {
		blocks = append(blocks, prefix)
	}
	for _, s := range sections {
		blocks = append(blocks, strings.TrimSpace("### "+s.name+"\n\n"+s.content))
	}
	drafted := ""
	if len(blocks) > 0 {
		drafted = "\n" + strings.Join(blocks, "\n\n") + "\n"
	}
	return changelog[:m[0]] + "## [Unreleased]\n" + drafted + changelog[m[3]:], nil
}
