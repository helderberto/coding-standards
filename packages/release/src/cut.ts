import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Context } from './context.ts';
import { commitRelease } from './git.ts';
import { nextRelease } from './next-release.ts';
import { readManifest } from './package-json.ts';
import { tagFormat } from './tags.ts';
import { findPackages, type Package } from './workspace.ts';

export interface Cut {
  readonly name: string;
  readonly version: string;
  readonly tag: string;
  readonly notes: string;
}

interface CutPackage {
  readonly context: Context & { date: string };
  readonly monorepo: boolean;
  readonly pkg: Package;
}

async function cutPackage({ context, monorepo, pkg }: CutPackage): Promise<Cut | null> {
  const { root, run, log, dryRun, date } = context;
  const changelogPath = join(pkg.dir, 'CHANGELOG.md');
  const changelog = await readFile(changelogPath, 'utf8').catch(() => null);
  if (changelog === null) {
    log(`${pkg.name}: no CHANGELOG.md`);
    return null;
  }
  const tagOf = tagFormat({ monorepo, name: pkg.name });
  const release = nextRelease({ changelog, current: pkg.version, date, tagOf });
  if (release === null) {
    log(`${pkg.name}: nothing under [Unreleased]`);
    return null;
  }
  const tag = tagOf(release.version);
  const result = { name: pkg.name, version: release.version, tag, notes: release.notes };
  if (dryRun) {
    log(`${pkg.name}: would release ${tag}`);
    return result;
  }
  const manifestPath = join(pkg.dir, 'package.json');
  const manifest = await readManifest(pkg.dir);
  await writeFile(changelogPath, release.changelog);
  await writeFile(
    manifestPath,
    `${JSON.stringify({ ...manifest, version: release.version }, null, 2)}\n`,
  );
  await commitRelease({ run, cwd: root, files: [changelogPath, manifestPath], tag });
  log(`${pkg.name}: released ${tag}`);
  return result;
}

export async function cut(context: Context & { date: string }): Promise<Cut[]> {
  const { monorepo, packages } = await findPackages({
    root: context.root,
    name: context.packageName,
  });
  // Each release commits and tags, so packages run one after another.
  return packages.reduce<Promise<Cut[]>>(async (previous, pkg) => {
    const cuts = await previous;
    const result = await cutPackage({ context, monorepo, pkg });
    return result === null ? cuts : [...cuts, result];
  }, Promise.resolve([]));
}
