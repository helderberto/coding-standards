package release

import (
	"bytes"
	"context"
	"fmt"
	"os/exec"
	"strings"
)

type git struct {
	dir string
}

func (g git) run(ctx context.Context, args ...string) (string, error) {
	cmd := exec.CommandContext(ctx, "git", args...)
	cmd.Dir = g.dir
	var out, stderr bytes.Buffer
	cmd.Stdout, cmd.Stderr = &out, &stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("git %s: %w: %s", strings.Join(args, " "), err, strings.TrimSpace(stderr.String()))
	}
	return out.String(), nil
}

func (g git) lastTag(ctx context.Context) (string, error) {
	out, err := g.run(ctx, "tag", "--list", "v*.*.*", "--merged", "HEAD", "--sort=-v:refname")
	if err != nil {
		return "", err
	}
	for tag := range strings.FieldsSeq(out) {
		if semver.MatchString(tag) {
			return tag, nil
		}
	}
	return "", nil
}

func (g git) commitsSince(ctx context.Context, tag string) ([]commit, error) {
	args := []string{"log", "--reverse", "--format=%s%x1f%b%x1e"}
	if tag != "" {
		args = append(args, tag+"..HEAD")
	}
	out, err := g.run(ctx, args...)
	if err != nil {
		return nil, err
	}
	var commits []commit
	for record := range strings.SplitSeq(out, "\x1e") {
		subject, body, _ := strings.Cut(strings.TrimLeft(record, "\n"), "\x1f")
		if subject != "" {
			commits = append(commits, commit{subject: subject, body: body})
		}
	}
	return commits, nil
}

func (g git) hasTag(ctx context.Context, tag string) bool {
	_, err := g.run(ctx, "rev-parse", "-q", "--verify", "refs/tags/"+tag)
	return err == nil
}

func (g git) commitAndTag(ctx context.Context, file, tag string) error {
	if _, err := g.run(ctx, "add", "--", file); err != nil {
		return err
	}
	if _, err := g.run(ctx, "commit", "-m", "chore(release): "+tag, "--", file); err != nil {
		return err
	}
	_, err := g.run(ctx, "tag", "-a", tag, "-m", tag)
	return err
}
