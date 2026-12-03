import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Context } from './context.ts';
import { commitRelease } from './git.ts';
import { nextRelease } from './next-release.ts';
import { readManifest } from './package-json.ts';
import { tagFormat } from './tags.ts';
import { findPackages } from './workspace.ts';

export interface Cut {
  readonly name: string;
  readonly version: string;
  readonly tag: string;
  readonly notes: string;
}

export async function cut(context: Context & { date: string }): Promise<Cut[]> {
  const { root, run, log, dryRun, packageName, date } = context;
  const { monorepo, packages } = await findPackages({ root, name: packageName });
  const cuts: Cut[] = [];
  for (const pkg of packages) {
    const changelogPath = join(pkg.dir, 'CHANGELOG.md');
    const changelog = await readFile(changelogPath, 'utf8').catch(() => null);
    if (changelog === null) {
      log(`${pkg.name}: no CHANGELOG.md`);
      continue;
    }
    const tagOf = tagFormat({ monorepo, name: pkg.name });
    const release = nextRelease({ changelog, current: pkg.version, date, tagOf });
    if (release === null) {
      log(`${pkg.name}: nothing under [Unreleased]`);
      continue;
    }
    const tag = tagOf(release.version);
    cuts.push({ name: pkg.name, version: release.version, tag, notes: release.notes });
    if (dryRun) {
      log(`${pkg.name}: would release ${tag}`);
      continue;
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
  }
  return cuts;
}
