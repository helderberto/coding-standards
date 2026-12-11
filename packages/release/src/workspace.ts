import { access, readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

import { PACKAGE_MANAGERS } from './constants.ts';
import { readManifest, stringField, stringList } from './package-json.ts';
import type { PackageManager } from './types.ts';

export interface Package {
  readonly name: string;
  readonly version: string;
  readonly dir: string;
  readonly path: string;
  readonly private: boolean;
}

export interface Workspace {
  readonly monorepo: boolean;
  readonly packages: readonly Package[];
}

const UNSUPPORTED_LOCKFILES = ['yarn.lock', 'bun.lock', 'bun.lockb'];

async function exists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  );
}

export async function packageManagerOf(root: string): Promise<PackageManager> {
  if (await exists(join(root, 'pnpm-lock.yaml'))) {
    return PACKAGE_MANAGERS.pnpm;
  }
  for (const lockfile of UNSUPPORTED_LOCKFILES) {
    if (await exists(join(root, lockfile))) {
      throw new Error(`${lockfile}: only npm and pnpm are supported`);
    }
  }
  return PACKAGE_MANAGERS.npm;
}

function pnpmPatterns(yaml: string): string[] {
  const block = /^packages:\n((?:[ \t]+-.*\n?)+)/m.exec(yaml)?.[1] ?? '';
  return block
    .split('\n')
    .map((line) => line.replace(/^\s*-\s*/, '').replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

async function workspacePatterns(root: string): Promise<string[] | null> {
  const pnpmWorkspace = join(root, 'pnpm-workspace.yaml');
  // pnpm-workspace.yaml may hold only settings, such as savePrefix, in a single-package repo.
  const patterns = (await exists(pnpmWorkspace))
    ? pnpmPatterns(await readFile(pnpmWorkspace, 'utf8'))
    : stringList((await readManifest(root))['workspaces']);
  return patterns.length === 0 ? null : patterns;
}

async function expand({ root, pattern }: { root: string; pattern: string }): Promise<string[]> {
  if (pattern.includes('**') || /\*./.test(pattern)) {
    throw new Error(`${pattern}: only "dir" and "dir/*" workspace patterns are supported`);
  }
  if (!pattern.endsWith('/*')) {
    return [join(root, pattern)];
  }
  const parent = join(root, pattern.slice(0, -2));
  const entries = await readdir(parent, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(parent, entry.name))
    .toSorted();
}

async function packageAt({ root, dir }: { root: string; dir: string }): Promise<Package> {
  const manifest = await readManifest(dir);
  return {
    name: stringField({ manifest, key: 'name' }) ?? relative(root, dir),
    version: stringField({ manifest, key: 'version' }) ?? '0.0.0',
    dir,
    path: relative(root, dir) || '.',
    private: manifest['private'] === true,
  };
}

async function allPackages(root: string): Promise<Workspace> {
  const patterns = await workspacePatterns(root);
  if (patterns === null) {
    return { monorepo: false, packages: [await packageAt({ root, dir: root })] };
  }
  const included = patterns.filter((pattern) => !pattern.startsWith('!'));
  const excluded = patterns
    .filter((pattern) => pattern.startsWith('!'))
    .map((pattern) => join(root, pattern.slice(1)));
  const dirs = (await Promise.all(included.map((pattern) => expand({ root, pattern })))).flat();
  const candidates = dirs.filter((dir) => !excluded.includes(dir));
  const hasManifest = await Promise.all(candidates.map((dir) => exists(join(dir, 'package.json'))));
  const withManifest = candidates.filter((_, index) => hasManifest[index]);
  const packages = await Promise.all(withManifest.map((dir) => packageAt({ root, dir })));
  return { monorepo: true, packages };
}

export async function findPackages({
  root,
  name,
}: {
  root: string;
  name?: string;
}): Promise<Workspace> {
  const workspace = await allPackages(root);
  if (name === undefined) {
    return workspace;
  }
  const packages = workspace.packages.filter((pkg) => pkg.name === name);
  if (packages.length === 0) {
    throw new Error(`No package named ${name}`);
  }
  return { monorepo: workspace.monorepo, packages };
}
