package release

import (
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"
)

var (
	releasedHeading = regexp.MustCompile(`(?m)^## \[(\d+\.\d+\.\d+)\]`)
	unreleasedLink  = regexp.MustCompile(`(?im)^\[(unreleased)\]: (\S+?)/(?:commits|compare)/\S+$`)
	linkLine        = regexp.MustCompile(`(?m)^\[[^\]]+\]: `)
	semver          = regexp.MustCompile(`^v(\d+\.\d+\.\d+)$`)
)

type next struct {
	version   string
	notes     string
	changelog string
}

func bump(current, body string) (string, bool, error) {
	_, sections := parseSections(body)
	var added, fixed, removed bool
	for _, s := range sections {
		if !strings.HasPrefix(s.content, "- ") {
			continue
		}
		switch s.name {
		case "Removed":
			removed = true
		case "Added", "Changed", "Deprecated":
			added = true
		case "Fixed", "Security":
			fixed = true
		}
	}
	major := removed || strings.Contains(body, breakingMark)
	if !major && !added && !fixed {
		return "", false, nil
	}
	nums := make([]int, 3)
	for i, p := range strings.Split(current, ".") {
		n, err := strconv.Atoi(p)
		if err != nil || i > 2 {
			return "", false, fmt.Errorf("bad version %q", current)
		}
		nums[i] = n
	}
	switch {
	case major && nums[0] > 0:
		return fmt.Sprintf("%d.0.0", nums[0]+1), true, nil
	case major || added:
		return fmt.Sprintf("%d.%d.0", nums[0], nums[1]+1), true, nil
	}
	return fmt.Sprintf("%d.%d.%d", nums[0], nums[1], nums[2]+1), true, nil
}

func nextRelease(changelog string, day time.Time) (next, bool, error) {
	block := unreleasedBlock.FindStringSubmatchIndex(changelog)
	link := unreleasedLink.FindStringSubmatch(changelog)
	if block == nil || link == nil {
		return next{}, false, errNoUnreleased
	}
	body := strings.TrimSpace(changelog[block[2]:block[3]])
	current, previous := "0.0.0", false
	if m := releasedHeading.FindStringSubmatch(changelog); m != nil {
		current, previous = m[1], true
	}
	version, ok, err := bump(current, body)
	if err != nil || !ok {
		return next{}, false, err
	}
	released := fmt.Sprintf("%s/releases/tag/v%s", link[2], version)
	if previous {
		released = fmt.Sprintf("%s/compare/v%s...v%s", link[2], current, version)
	}
	links := fmt.Sprintf("[%s]: %s/compare/v%s...HEAD\n[%s]: %s", link[1], link[2], version, version, released)
	out := changelog[:block[0]] + fmt.Sprintf("## [Unreleased]\n\n## [%s] - %s\n\n%s\n", version, day.Format(time.DateOnly), body) + changelog[block[3]:]
	out = strings.Replace(out, link[0], links, 1)
	return next{version: version, notes: body, changelog: out}, true, nil
}

func sectionNotes(changelog, tag string) (string, error) {
	m := semver.FindStringSubmatch(tag)
	if m == nil {
		return "", fmt.Errorf("tag %q is not vX.Y.Z", tag)
	}
	head := "## [" + m[1] + "]"
	_, after, ok := strings.Cut(changelog, head+" ")
	if !ok {
		return "", fmt.Errorf("no %s in the changelog", head)
	}
	_, rest, _ := strings.Cut(after, "\n")
	if end := strings.Index(rest, "\n## ["); end >= 0 {
		rest = rest[:end]
	}
	if loc := linkLine.FindStringIndex(rest); loc != nil {
		rest = rest[:loc[0]]
	}
	return strings.TrimSpace(rest) + "\n", nil
}
