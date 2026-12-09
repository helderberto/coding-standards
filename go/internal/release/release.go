// Package release drafts a Keep a Changelog file from Conventional Commits,
// cuts a release from it and prints a version's notes.
package release

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"time"
)

const changelogFile = "CHANGELOG.md"

// Options configures every command. Tag is read by Notes only.
type Options struct {
	Dir          string
	DryRun       bool
	Tag          string
	Now          func() time.Time
	Out          io.Writer
	GithubOutput string
}

func (o Options) path() string {
	return filepath.Join(o.Dir, changelogFile)
}

// Draft adds entries for the commits since the last vX.Y.Z tag under [Unreleased].
func Draft(ctx context.Context, o Options) error {
	body, err := os.ReadFile(o.path())
	if err != nil {
		return fmt.Errorf("read changelog: %w", err)
	}
	g := git{dir: o.Dir}
	tag, err := g.lastTag(ctx)
	if err != nil {
		return err
	}
	commits, err := g.commitsSince(ctx, tag)
	if err != nil {
		return err
	}
	var entries []entry
	for _, c := range commits {
		if e, ok := entryOf(c); ok {
			entries = append(entries, e)
		}
	}
	drafted, err := draftChangelog(string(body), entries)
	if err != nil {
		return err
	}
	if o.DryRun {
		m := unreleasedBlock.FindStringSubmatchIndex(drafted)
		_, err = fmt.Fprintf(o.Out, "## [Unreleased]\n%s\n", drafted[m[2]:m[3]])
		return err
	}
	if err := os.WriteFile(o.path(), []byte(drafted), 0o644); err != nil { //nolint:gosec // CHANGELOG.md is a committed file
		return fmt.Errorf("write changelog: %w", err)
	}
	return nil
}

// Cut moves [Unreleased] under the next version, commits and tags it.
// It does nothing when [Unreleased] has no entries.
func Cut(ctx context.Context, o Options) error {
	body, err := os.ReadFile(o.path())
	if err != nil {
		return fmt.Errorf("read changelog: %w", err)
	}
	n, ok, err := nextRelease(string(body), o.Now())
	if err != nil {
		return err
	}
	if !ok {
		return o.writeOutputs("released=false\n")
	}
	tag := "v" + n.version
	if o.DryRun {
		_, err = fmt.Fprintf(o.Out, "%s\n\n## [%s] - %s\n\n%s\n", n.version, n.version, o.Now().Format(time.DateOnly), n.notes)
		return err
	}
	g := git{dir: o.Dir}
	if g.hasTag(ctx, tag) {
		return fmt.Errorf("tag %s already exists", tag)
	}
	if err := os.WriteFile(o.path(), []byte(n.changelog), 0o644); err != nil { //nolint:gosec // CHANGELOG.md is a committed file
		return fmt.Errorf("write changelog: %w", err)
	}
	if err := g.commitAndTag(ctx, changelogFile, tag); err != nil {
		return err
	}
	if _, err := fmt.Fprintln(o.Out, n.version); err != nil {
		return err
	}
	return o.writeOutputs("released=true\nversion=" + n.version + "\ntag=" + tag + "\n")
}

// Notes prints the body of the changelog section for o.Tag.
func Notes(o Options) error {
	body, err := os.ReadFile(o.path())
	if err != nil {
		return fmt.Errorf("read changelog: %w", err)
	}
	notes, err := sectionNotes(string(body), o.Tag)
	if err != nil {
		return err
	}
	_, err = fmt.Fprint(o.Out, notes)
	return err
}

func (o Options) writeOutputs(lines string) error {
	if o.GithubOutput == "" || o.DryRun {
		return nil
	}
	f, err := os.OpenFile(o.GithubOutput, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600)
	if err != nil {
		return fmt.Errorf("open github output: %w", err)
	}
	_, werr := f.WriteString(lines)
	return errors.Join(werr, f.Close())
}
