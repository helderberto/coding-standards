import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main } from './main.ts';
import type { Run } from './runner.ts';

const CHANGELOG =
  '## [Unreleased]\n\n### Fixed\n\n- A crash.\n\n[unreleased]: https://github.com/me/tool/commits/main\n';

let root = '';
const logs: string[] = [];
const log = (line: string) => {
  logs.push(line);
};
const run: Run = async () => '';

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-main-'));
  logs.length = 0;
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'tool', version: '1.0.0' }));
  await writeFile(join(root, 'CHANGELOG.md'), CHANGELOG);
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('main', () => {
  it('prints usage for an unknown command', async () => {
    expect(await main({ argv: ['ship'], env: {}, root, run, log, date: '2026-12-03' })).toBe(1);
    expect(logs).toEqual([
      'Usage: release <draft|cut|publish|check> [--package <name>] [--dry-run] [--otp <code>] [--base <ref>]',
    ]);
  });

  it('passes --package and --dry-run to the command', async () => {
    const argv = ['cut', '--package', 'tool', '--dry-run'];

    expect(await main({ argv, env: {}, root, run, log, date: '2026-12-03' })).toBe(0);
    expect(logs).toEqual(['tool: would release v1.0.1']);
  });

  it('checks the branch against --base, and fails when a change lists nothing', async () => {
    await writeFile(
      join(root, 'CHANGELOG.md'),
      CHANGELOG.replace('### Fixed\n\n- A crash.\n\n', ''),
    );
    const git: Run = async ({ args }) =>
      args[0] === 'diff' ? 'src/tool.ts\n' : '{"version":"1.0.0"}';
    const argv = ['check', '--base', 'origin/main'];

    expect(await main({ argv, env: {}, root, run: git, log, date: '2026-12-03' })).toBe(1);
    expect(logs).toEqual([
      'tool: src/tool.ts changed, but CHANGELOG.md has nothing under [Unreleased]. Run release draft, then edit it.',
    ]);
  });

  it('passes the check when every change is listed', async () => {
    const git: Run = async ({ args }) =>
      args[0] === 'diff' ? 'src/tool.ts\n' : '{"version":"1.0.0"}';
    const argv = ['check', '--base', 'origin/main'];

    expect(await main({ argv, env: {}, root, run: git, log, date: '2026-12-03' })).toBe(0);
    expect(logs).toEqual(['Every changed package lists what changed.']);
  });

  it('needs --base to check', async () => {
    expect(await main({ argv: ['check'], env: {}, root, run, log, date: '2026-12-03' })).toBe(1);
    expect(logs).toEqual(['check needs --base <ref>, such as --base origin/main']);
  });

  it('reports an error without a stack', async () => {
    const argv = ['cut', '--package', 'other'];

    expect(await main({ argv, env: {}, root, run, log, date: '2026-12-03' })).toBe(1);
    expect(logs).toEqual(['No package named other']);
  });

  it('hands the releases to GitHub Actions after a cut', async () => {
    const output = join(root, 'output');
    await writeFile(output, '');

    await main({
      argv: ['cut'],
      env: { GITHUB_OUTPUT: output },
      root,
      run,
      log,
      date: '2026-12-03',
    });

    const line = await readFile(output, 'utf8');
    expect(line).toMatch(/^releases=\[.*\]\n$/);
    const [release] = JSON.parse(line.slice('releases='.length));
    expect(release).toMatchObject({ name: 'tool', version: '1.0.1', tag: 'v1.0.1' });
    expect(await readFile(release.notesFile, 'utf8')).toBe('### Fixed\n\n- A crash.\n');
  });
});
