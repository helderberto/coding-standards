import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main } from './main.ts';
import { run } from './runner.ts';

const REPO = 'https://github.com/me/tool';
let root = '';
const logs: string[] = [];
const log = (line: string) => {
  logs.push(line);
};

const git = (...args: string[]) => run({ cmd: 'git', args, cwd: root });
const release = (...argv: string[]) => main({ argv, env: {}, root, run, log, date: '2026-12-03' });

async function writeJson({ path, value }: { path: string; value: unknown }) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), `${JSON.stringify(value, null, 2)}\n`);
}

async function commit({ path, message }: { path: string; message: string }) {
  await writeFile(join(root, path), message);
  await git('add', '--all');
  await git('commit', '--message', message);
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-repo-'));
  logs.length = 0;
  await git('init', '--quiet', '--initial-branch=main');
  await git('config', 'user.name', 'Test');
  await git('config', 'user.email', 'test@example.com');
  await git('config', 'commit.gpgsign', 'false');
  await git('config', 'tag.gpgsign', 'false');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('release on a git repo', () => {
  it('drafts, then cuts v0.1.0 in a single-package repo', async () => {
    await writeJson({
      path: 'package.json',
      value: { name: 'tool', version: '0.0.0', repository: 'me/tool' },
    });
    await commit({ path: 'a.txt', message: 'feat: add a run command' });
    await commit({ path: 'b.txt', message: 'docs: explain run' });

    expect(await release('draft')).toBe(0);
    await git('add', '--all');
    await git('commit', '--message', 'docs: edit changelog');
    expect(await release('cut')).toBe(0);

    const changelog = await readFile(join(root, 'CHANGELOG.md'), 'utf8');
    expect(changelog).toContain('## [0.1.0] - 2026-12-03\n\n### Added\n\n- add a run command\n');
    expect(changelog).toContain(`[0.1.0]: ${REPO}/releases/tag/v0.1.0`);
    expect(await git('log', '-1', '--format=%s')).toBe('chore(release): v0.1.0\n');
    expect(await git('tag', '--list')).toBe('v0.1.0\n');
  });

  it('drafts and cuts only the monorepo package that changed', async () => {
    await writeJson({ path: 'package.json', value: { private: true } });
    await writeFile(join(root, 'pnpm-workspace.yaml'), "packages:\n  - 'packages/*'\n");
    for (const name of ['a', 'b']) {
      await writeJson({
        path: `packages/${name}/package.json`,
        value: { name: `@me/${name}`, version: '1.0.0', repository: 'me/tool' },
      });
    }
    await git('add', '--all');
    await git('commit', '--message', 'chore: set up');
    await git('tag', '@me/a@1.0.0');
    await git('tag', '@me/b@1.0.0');
    await commit({ path: 'packages/a/x.txt', message: 'fix(a): stop a crash' });

    await release('draft');
    await git('add', '--all');
    await git('commit', '--message', 'docs: edit changelog');
    await release('cut');

    expect(logs).toEqual([
      '@me/a: drafted 1 entry in packages/a/CHANGELOG.md',
      '@me/b: no changes since @me/b@1.0.0',
      '@me/a: released @me/a@1.0.1',
      '@me/b: no CHANGELOG.md',
    ]);
    expect(await readFile(join(root, 'packages/a/CHANGELOG.md'), 'utf8')).toContain(
      `[1.0.1]: ${REPO}/releases/tag/%40me%2Fa%401.0.1`,
    );
    expect(await git('log', '-1', '--format=%s')).toBe('chore(release): @me/a@1.0.1\n');
    expect(await git('tag', '--points-at', 'HEAD')).toBe('@me/a@1.0.1\n');
  });
});
