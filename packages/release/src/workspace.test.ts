import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { findPackages, packageManagerOf } from './workspace.ts';

let root = '';

async function writeJson({ path, value }: { path: string; value: unknown }) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), JSON.stringify(value));
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-workspace-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('packageManagerOf', () => {
  it('reads the package manager from the lockfile', async () => {
    expect(await packageManagerOf(root)).toBe('npm');
    await writeFile(join(root, 'package-lock.json'), '{}');
    expect(await packageManagerOf(root)).toBe('npm');
    await writeFile(join(root, 'pnpm-lock.yaml'), '');
    expect(await packageManagerOf(root)).toBe('pnpm');
  });

  it('refuses a lockfile it does not support', async () => {
    await writeFile(join(root, 'yarn.lock'), '');
    await expect(packageManagerOf(root)).rejects.toThrow(
      'yarn.lock: only npm and pnpm are supported',
    );
  });
});

describe('findPackages', () => {
  it('finds the root package in a single-package repo', async () => {
    await writeJson({ path: 'package.json', value: { name: 'tool', version: '1.0.0' } });

    expect(await findPackages({ root })).toEqual({
      monorepo: false,
      packages: [{ name: 'tool', version: '1.0.0', dir: root, path: '.', private: false }],
    });
  });

  it('finds the root package when pnpm-workspace.yaml holds only settings', async () => {
    await writeJson({ path: 'package.json', value: { name: 'tool', version: '1.0.0' } });
    await writeFile(
      join(root, 'pnpm-workspace.yaml'),
      "savePrefix: ''\nallowBuilds:\n  a: false\n",
    );

    expect(await findPackages({ root })).toEqual({
      monorepo: false,
      packages: [{ name: 'tool', version: '1.0.0', dir: root, path: '.', private: false }],
    });
  });

  it('finds pnpm workspace packages', async () => {
    await writeJson({ path: 'package.json', value: { name: 'root', private: true } });
    await writeFile(
      join(root, 'pnpm-workspace.yaml'),
      "packages:\n  - 'packages/*'\n  - tools/cli\n\ncatalog:\n  a: 1.0.0\n",
    );
    await writeJson({
      path: 'packages/a/package.json',
      value: { name: '@me/a', version: '0.1.0' },
    });
    await writeJson({ path: 'packages/b/package.json', value: { name: '@me/b', private: true } });
    await writeJson({ path: 'tools/cli/package.json', value: { name: 'cli', version: '2.0.0' } });
    await mkdir(join(root, 'packages/empty'));

    const { monorepo, packages } = await findPackages({ root });

    expect(monorepo).toBe(true);
    expect(packages.map(({ name, path, version }) => ({ name, path, version }))).toEqual([
      { name: '@me/a', path: 'packages/a', version: '0.1.0' },
      { name: '@me/b', path: 'packages/b', version: '0.0.0' },
      { name: 'cli', path: 'tools/cli', version: '2.0.0' },
    ]);
    expect(packages[1]?.private).toBe(true);
  });

  it('finds npm workspace packages', async () => {
    await writeJson({ path: 'package.json', value: { name: 'root', workspaces: ['packages/*'] } });
    await writeJson({ path: 'packages/a/package.json', value: { name: 'a', version: '0.1.0' } });

    const { monorepo, packages } = await findPackages({ root });

    expect(monorepo).toBe(true);
    expect(packages.map(({ name }) => name)).toEqual(['a']);
  });

  it('keeps only the package asked for', async () => {
    await writeJson({ path: 'package.json', value: { name: 'root', workspaces: ['packages/*'] } });
    await writeJson({ path: 'packages/a/package.json', value: { name: 'a' } });
    await writeJson({ path: 'packages/b/package.json', value: { name: 'b' } });

    const { packages } = await findPackages({ root, name: 'b' });

    expect(packages.map(({ name }) => name)).toEqual(['b']);
    await expect(findPackages({ root, name: 'c' })).rejects.toThrow('No package named c');
  });
});
