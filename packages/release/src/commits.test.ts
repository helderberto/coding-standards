import { describe, expect, it } from 'vitest';

import { entryOf, parseCommit } from './commits.ts';

describe('parseCommit', () => {
  it('reads type, scope and description', () => {
    expect(parseCommit({ subject: 'feat(release): add draft', body: '' })).toEqual({
      type: 'feat',
      breaking: false,
      description: 'add draft',
    });
  });

  it('marks a commit breaking by ! or a BREAKING CHANGE footer', () => {
    expect(parseCommit({ subject: 'feat!: drop node 20', body: '' })?.breaking).toBe(true);
    expect(parseCommit({ subject: 'fix: x', body: 'Why.\n\nBREAKING CHANGE: y' })?.breaking).toBe(
      true,
    );
    expect(parseCommit({ subject: 'fix: x', body: 'BREAKING-CHANGE: y' })?.breaking).toBe(true);
  });

  it('ignores merge commits', () => {
    expect(parseCommit({ subject: "Merge branch 'main'", body: '' })).toBeNull();
    expect(parseCommit({ subject: 'Merge pull request #1 from a/b', body: '' })).toBeNull();
  });

  it('keeps a subject that is not a conventional commit, untyped', () => {
    expect(parseCommit({ subject: 'Update readme', body: '' })).toEqual({
      type: '',
      breaking: false,
      description: 'Update readme',
    });
  });
});

describe('entryOf', () => {
  it('sorts commits into Keep a Changelog sections', () => {
    expect(entryOf({ type: 'feat', breaking: false, description: 'a' })).toEqual({
      section: 'Added',
      line: '- a',
    });
    expect(entryOf({ type: 'fix', breaking: false, description: 'b' })?.section).toBe('Fixed');
    expect(entryOf({ type: 'perf', breaking: false, description: 'c' })?.section).toBe('Changed');
  });

  it('marks breaking entries, whatever their type', () => {
    expect(entryOf({ type: 'refactor', breaking: true, description: 'd' })).toEqual({
      section: 'Changed',
      line: '- **Breaking:** d',
    });
    expect(entryOf({ type: 'feat', breaking: true, description: 'e' })?.section).toBe('Added');
  });

  it('puts untyped commits under Changed, for the user to sort out', () => {
    expect(entryOf({ type: '', breaking: false, description: 'h' })).toEqual({
      section: 'Changed',
      line: '- h',
    });
  });

  it('leaves out commits users do not see', () => {
    expect(entryOf({ type: 'chore', breaking: false, description: 'f' })).toBeNull();
    expect(entryOf({ type: 'docs', breaking: false, description: 'g' })).toBeNull();
  });
});
