package release

import (
	"regexp"
	"strings"
)

const (
	breakingMark = "**Breaking:**"
	changed      = "Changed"
)

var (
	subjectPattern = regexp.MustCompile(`^(\w+)(?:\([^)]*\))?(!)?: (.+)$`)
	breakingFooter = regexp.MustCompile(`(?m)^BREAKING[ -]CHANGE: `)
	mergePattern   = regexp.MustCompile(`^Merge `)
)

type commit struct {
	subject string
	body    string
}

type entry struct {
	section string
	line    string
}

func commitSection(typ string) string {
	switch typ {
	case "":
		return changed
	case "feat":
		return "Added"
	case "fix":
		return "Fixed"
	case "perf", "revert":
		return changed
	}
	return ""
}

func entryOf(c commit) (entry, bool) {
	if mergePattern.MatchString(c.subject) {
		return entry{}, false
	}
	typ, description, breaking := "", c.subject, breakingFooter.MatchString(c.body)
	if m := subjectPattern.FindStringSubmatch(c.subject); m != nil {
		typ, description = m[1], m[3]
		breaking = breaking || m[2] == "!"
	}
	section := commitSection(typ)
	if breaking {
		if section == "" {
			section = changed
		}
		return entry{section: section, line: "- " + breakingMark + " " + description}, true
	}
	if section == "" {
		return entry{}, false
	}
	return entry{section: section, line: "- " + strings.TrimSpace(description)}, true
}
