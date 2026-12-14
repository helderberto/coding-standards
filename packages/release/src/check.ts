import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { UNRELEASED } from './constants.ts';
import type { Context } from './context.ts';
import { readManifest, stringList } from './package-json.ts';
import { findPackages } from './workspace.ts';
import type { Package } from './workspace.ts';

// Paths inside a package that a release doesn't ship, so a change there needs no entry.
const UNSHIPPED = [
  /^README\.md$/,
  /^CHANGELOG\.md$/,
  /^docs\//,
  /^fixtures\//,
  /^src\/.*\.test\.[cm]?[jt]sx?$/,
  /^\./,
  /^(AGENTS|CLAUDE|CONTRIBUTING)\.md$/,
  /^(pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb?|pnpm-workspace\.yaml)$/,
  /^(tsconfig[^/]*\.json|lefthook\.ya?ml|[^/]+\.config\.[cm]?[jt]s)$/,
];

// package.json fields that only the repo's own tooling reads.
const UNSHIPPED_FIELDS = ['devDependencies', 'scripts', 'packageManager', 'prettier', 'release'];

interface CheckOptions {
  readonly context: Context;
  readonly base: string;
}

interface PackageCheck {
  readonly options: CheckOptions;
  readonly pkg: Package;
  readonly changed: readonly string[];
}

function git({ context, args }: { context: Context; args: readonly string[] }) {
  return context.run({ cmd: 'git', args, cwd: context.root });
}

function prefixOf(pkg: Package): string {
  return pkg.path === '.' ? '' : `${pkg.path}/`;
}

async function baseManifest({ options, pkg }: Omit<PackageCheck, 'changed'>) {
  const args = ['show', `${options.base}:${prefixOf(pkg)}package.json`];
  const manifest = await git({ context: options.context, args }).catch(() => null);
  return manifest === null ? null : Object(JSON.parse(manifest));
}

function shippedFields(manifest: unknown): string {
  const entries = Object.entries(Object(manifest)).filter(
    ([key]) => !UNSHIPPED_FIELDS.includes(key),
  );
  return JSON.stringify(entries);
}

async function manifestShips({ options, pkg }: Omit<PackageCheck, 'changed'>) {
  const before = await baseManifest({ options, pkg });
  return before === null || shippedFields(before) !== shippedFields(await readManifest(pkg.dir));
}

async function changesOf({ options, pkg, changed }: PackageCheck): Promise<string[]> {
  const prefix = prefixOf(pkg);
  const watch = stringList(Object((await readManifest(pkg.dir))['release'])['watch']);
  const shipped = (file: string) =>
    !UNSHIPPED.some((pattern) => pattern.test(file.slice(prefix.length)));
  const own = changed.filter((file) => file.startsWith(prefix) && shipped(file));
  const watched = changed.filter((file) => watch.some((path) => file.startsWith(path)));
  const manifest = `${prefix}package.json`;
  const ships = !own.includes(manifest) || (await manifestShips({ options, pkg }));
  return [...own, ...watched].filter((file) => ships || file !== manifest);
}

async function baseVersion({ options, pkg }: Omit<PackageCheck, 'changed'>) {
  const manifest = await baseManifest({ options, pkg });
  return manifest === null ? null : String(manifest['version']);
}

async function problemOf({ options, pkg, changed }: PackageCheck): Promise<string | null> {
  const changelog = await readFile(join(pkg.dir, 'CHANGELOG.md'), 'utf8').catch(() => null);
  if (pkg.private || changelog === null) {
    return null;
  }
  const files = await changesOf({ options, pkg, changed });
  const listed = (UNRELEASED.exec(changelog)?.[1] ?? '').trim() !== '';
  if (files.length === 0 || listed) {
    return null;
  }
  // A release moves the version of a package the base already had.
  const before = await baseVersion({ options, pkg });
  if (before !== null && before !== pkg.version) {
    return null;
  }
  return `${pkg.name}: ${files.join(', ')} changed, but CHANGELOG.md has nothing under [Unreleased]. Run release draft, then edit it.`;
}

// Each package a branch changes since base must say what changed, or be released in it.
export async function check(options: CheckOptions): Promise<string[]> {
  const { context, base } = options;
  const diff = await git({ context, args: ['diff', '--name-only', `${base}...HEAD`] });
  const changed = diff.split('\n').filter(Boolean);
  const { packages } = await findPackages({ root: context.root, name: context.packageName });
  const problems = await Promise.all(packages.map((pkg) => problemOf({ options, pkg, changed })));
  return problems.filter((problem) => problem !== null);
}
