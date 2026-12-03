import { describe, expect, it } from 'vitest';

import { commitRelease, commitsSince, tagExists } from './git.ts';
import type { Command, Run } from './runner.ts';

function fakeRun(output = '') {
  const calls: Command[] = [];
  const run: Run = async (command) => {
    calls.push(command);
    return output;
  };
  return { run, calls };
}

describe('tagExists', () => {
  it('finds a tag by its exact name', async () => {
    expect(await tagExists({ run: fakeRun('v1.0.0\n').run, cwd: '/r', tag: 'v1.0.0' })).toBe(true);
    expect(await tagExists({ run: fakeRun('').run, cwd: '/r', tag: 'v1.0.0' })).toBe(false);
  });
});

describe('commitsSince', () => {
  it('reads the commits after a tag that touch a path', async () => {
    const { run, calls } = fakeRun('feat: a\x1f\x1e\nfix: b\x1fWhy.\n\nBREAKING CHANGE: c\n\x1e\n');

    const commits = await commitsSince({ run, cwd: '/r', from: 'v1.0.0', path: 'packages/a' });

    expect(calls).toEqual([
      {
        cmd: 'git',
        args: ['log', '--format=%s%x1f%b%x1e', 'v1.0.0..HEAD', '--', 'packages/a'],
        cwd: '/r',
      },
    ]);
    expect(commits).toEqual([
      { subject: 'feat: a', body: '' },
      { subject: 'fix: b', body: 'Why.\n\nBREAKING CHANGE: c' },
    ]);
  });

  it('reads the whole history without a tag', async () => {
    const { run, calls } = fakeRun('');

    expect(await commitsSince({ run, cwd: '/r', from: null, path: '.' })).toEqual([]);
    expect(calls[0]?.args).toEqual(['log', '--format=%s%x1f%b%x1e', '--', '.']);
  });
});

describe('commitRelease', () => {
  it('commits the files and tags the commit', async () => {
    const { run, calls } = fakeRun();

    await commitRelease({ run, cwd: '/r', files: ['CHANGELOG.md', 'package.json'], tag: 'v1.0.0' });

    expect(calls.map(({ args }) => args)).toEqual([
      ['add', '--', 'CHANGELOG.md', 'package.json'],
      ['commit', '--message', 'chore(release): v1.0.0'],
      ['tag', 'v1.0.0'],
    ]);
  });
});
