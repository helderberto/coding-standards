import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { draft } from './draft.ts';
import type { Command, Run } from './runner.ts';

let root = '';
const logs: string[] = [];
const log = (line: string) => {
  logs.push(line);
};

function gitWith({ tags, log: history }: { tags: string; log: string }) {
  const calls: Command[] = [];
  const run: Run = async (command) => {
    calls.push(command);
    return command.args[0] === 'tag' ? tags : history;
  };
  return { run, calls };
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-draft-'));
  logs.length = 0;
  await writeFile(
    join(root, 'package.json'),
    JSON.stringify({ name: 'tool', version: '1.0.0', repository: 'me/tool' }),
  );
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('draft', () => {
  it('starts a changelog from the commits since the last tag', async () => {
    const { run, calls } = gitWith({
      tags: 'v1.0.0\n',
      log: 'feat: a flag\x1f\x1e\nchore: deps\x1f\x1e\n',
    });

    await draft({ root, run, log, dryRun: false });

    expect(calls[1]?.args).toContain('v1.0.0..HEAD');
    expect(await readFile(join(root, 'CHANGELOG.md'), 'utf8')).toContain(
      '## [Unreleased]\n\n### Added\n\n- a flag\n\n[unreleased]: https://github.com/me/tool/commits/main\n',
    );
    expect(logs).toEqual(['tool: drafted 1 entry in CHANGELOG.md']);
  });

  it('prints the changelog instead of writing it on a dry run', async () => {
    const { run } = gitWith({ tags: '', log: 'fix: a crash\x1f\x1e' });
    const changelog = '## [Unreleased]\n\n[unreleased]: https://github.com/me/tool/commits/main\n';
    await writeFile(join(root, 'CHANGELOG.md'), changelog);

    await draft({ root, run, log, dryRun: true });

    expect(await readFile(join(root, 'CHANGELOG.md'), 'utf8')).toBe(changelog);
    expect(logs[0]).toContain('### Fixed\n\n- a crash');
  });

  it('leaves the changelog alone without user-facing commits', async () => {
    const { run } = gitWith({ tags: 'v1.0.0\n', log: 'docs: typo\x1f\x1e' });

    await draft({ root, run, log, dryRun: false });

    await expect(readFile(join(root, 'CHANGELOG.md'), 'utf8')).rejects.toThrow('ENOENT');
    expect(logs).toEqual(['tool: no changes since v1.0.0']);
  });
});
