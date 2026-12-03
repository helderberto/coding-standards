import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { cut } from './cut.ts';
import type { Command, Run } from './runner.ts';

const REPO = 'https://github.com/me/tool';
const CHANGELOG = `## [Unreleased]\n\n### Added\n\n- A flag.\n\n[unreleased]: ${REPO}/commits/main\n`;

let root = '';
const logs: string[] = [];
const log = (line: string) => {
  logs.push(line);
};
const calls: Command[] = [];
const run: Run = async (command) => {
  calls.push(command);
  return '';
};

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-cut-'));
  logs.length = 0;
  calls.length = 0;
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('cut', () => {
  it('releases a single package as vX.Y.Z', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'tool', version: '1.0.0' }));
    await writeFile(join(root, 'CHANGELOG.md'), CHANGELOG);

    const releases = await cut({ root, run, log, dryRun: false, date: '2026-12-03' });

    expect(releases).toEqual([
      { name: 'tool', version: '1.1.0', tag: 'v1.1.0', notes: '### Added\n\n- A flag.' },
    ]);
    expect(await readFile(join(root, 'CHANGELOG.md'), 'utf8')).toContain('## [1.1.0] - 2026-12-03');
    expect(await readFile(join(root, 'package.json'), 'utf8')).toBe(
      '{\n  "name": "tool",\n  "version": "1.1.0"\n}\n',
    );
    expect(calls.map(({ args }) => args.join(' '))).toEqual([
      `add -- ${join(root, 'CHANGELOG.md')} ${join(root, 'package.json')}`,
      'commit --message chore(release): v1.1.0',
      'tag v1.1.0',
    ]);
  });

  it('releases each monorepo package with entries, tagged <name>@x.y.z', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ workspaces: ['packages/*'] }));
    await mkdir(join(root, 'packages/a'), { recursive: true });
    await mkdir(join(root, 'packages/b'), { recursive: true });
    await writeFile(join(root, 'packages/a/package.json'), JSON.stringify({ name: '@me/a' }));
    await writeFile(join(root, 'packages/a/CHANGELOG.md'), CHANGELOG);
    await writeFile(join(root, 'packages/b/package.json'), JSON.stringify({ name: '@me/b' }));

    const releases = await cut({ root, run, log, dryRun: false, date: '2026-12-03' });

    expect(releases.map(({ tag }) => tag)).toEqual(['@me/a@0.1.0']);
    expect(calls.at(-1)?.args).toEqual(['tag', '@me/a@0.1.0']);
    expect(logs).toEqual(['@me/a: released @me/a@0.1.0', '@me/b: no CHANGELOG.md']);
  });

  it('changes nothing on a dry run', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'tool', version: '1.0.0' }));
    await writeFile(join(root, 'CHANGELOG.md'), CHANGELOG);

    const releases = await cut({ root, run, log, dryRun: true, date: '2026-12-03' });

    expect(releases.map(({ tag }) => tag)).toEqual(['v1.1.0']);
    expect(await readFile(join(root, 'CHANGELOG.md'), 'utf8')).toBe(CHANGELOG);
    expect(calls).toEqual([]);
    expect(logs).toEqual(['tool: would release v1.1.0']);
  });

  it('releases nothing when Unreleased is empty', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'tool', version: '1.0.0' }));
    await writeFile(
      join(root, 'CHANGELOG.md'),
      `## [Unreleased]\n\n[unreleased]: ${REPO}/commits/main\n`,
    );

    expect(await cut({ root, run, log, dryRun: false, date: '2026-12-03' })).toEqual([]);
    expect(logs).toEqual(['tool: nothing under [Unreleased]']);
  });
});
