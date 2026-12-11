import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { check } from './check.ts';
import type { Run } from './runner.ts';

const EMPTY = '## [Unreleased]\n\n[unreleased]: https://github.com/me/repo/commits/main\n';
const ENTRY =
  '## [Unreleased]\n\n### Added\n\n- a flag\n\n[unreleased]: https://github.com/me/repo/commits/main\n';

let root = '';

interface Pkg {
  readonly dir: string;
  readonly manifest: Record<string, unknown>;
  readonly changelog?: string;
}

async function writePackage({ dir, manifest, changelog }: Pkg) {
  await mkdir(join(root, dir), { recursive: true });
  await writeFile(join(root, dir, 'package.json'), JSON.stringify(manifest));
  if (changelog !== undefined) {
    await writeFile(join(root, dir, 'CHANGELOG.md'), changelog);
  }
}

// `git diff` answers the changed files, `git show` the package.json each path had on the base.
function gitWith({ changed, base = {} }: { changed: string[]; base?: Record<string, string> }) {
  const run: Run = async ({ args }) => {
    if (args[0] === 'diff') {
      return `${changed.join('\n')}\n`;
    }
    const manifest = base[String(args[1]).split(':')[1] ?? ''];
    if (manifest === undefined) {
      throw new Error('fatal: path does not exist');
    }
    return manifest;
  };
  return run;
}

const check_ = (run: Run) =>
  check({ context: { root, run, log: () => {}, dryRun: false }, base: 'main' });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-check-'));
  await writeFile(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - packages/*\n');
  await writePackage({ dir: '.', manifest: { name: 'repo', private: true } });
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('check', () => {
  it('passes a changed package that lists what changed', async () => {
    await writePackage({
      dir: 'packages/a',
      manifest: { name: 'a', version: '1.0.0' },
      changelog: ENTRY,
    });

    expect(await check_(gitWith({ changed: ['packages/a/src/a.ts'] }))).toEqual([]);
  });

  it('fails a changed package with nothing under [Unreleased]', async () => {
    await writePackage({
      dir: 'packages/a',
      manifest: { name: 'a', version: '1.0.0' },
      changelog: EMPTY,
    });

    expect(await check_(gitWith({ changed: ['packages/a/src/a.ts'] }))).toEqual([
      'a: packages/a/src/a.ts changed, but CHANGELOG.md has nothing under [Unreleased]. Run release draft, then edit it.',
    ]);
  });

  it('ignores files a release would not change', async () => {
    await writePackage({
      dir: 'packages/a',
      manifest: { name: 'a', version: '1.0.0' },
      changelog: EMPTY,
    });
    const changed = [
      'packages/a/README.md',
      'packages/a/CHANGELOG.md',
      'packages/a/docs/guide.md',
      'packages/a/fixtures/x.ts',
      'packages/a/src/a.test.ts',
      'README.md',
    ];

    expect(await check_(gitWith({ changed }))).toEqual([]);
  });

  it('passes a release, which moves the version', async () => {
    await writePackage({
      dir: 'packages/a',
      manifest: { name: 'a', version: '1.1.0' },
      changelog: EMPTY,
    });
    const base = { 'packages/a/package.json': JSON.stringify({ name: 'a', version: '1.0.0' }) };

    expect(await check_(gitWith({ changed: ['packages/a/src/a.ts'], base }))).toEqual([]);
  });

  it('counts changes to the paths a package watches', async () => {
    await writePackage({
      dir: 'packages/a',
      manifest: { name: 'a', version: '1.0.0', release: { watch: ['agents/'] } },
      changelog: EMPTY,
    });

    expect(await check_(gitWith({ changed: ['agents/general.md'] }))).toEqual([
      'a: agents/general.md changed, but CHANGELOG.md has nothing under [Unreleased]. Run release draft, then edit it.',
    ]);
  });

  it('skips packages that are private or have no changelog, as cut does', async () => {
    await writePackage({ dir: 'packages/a', manifest: { name: 'a', version: '1.0.0' } });
    await writePackage({
      dir: 'packages/b',
      manifest: { name: 'b', version: '1.0.0', private: true },
      changelog: EMPTY,
    });

    expect(
      await check_(gitWith({ changed: ['packages/a/src/a.ts', 'packages/b/src/b.ts'] })),
    ).toEqual([]);
  });
});
