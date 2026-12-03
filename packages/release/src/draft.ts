import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { entryOf, parseCommit } from './commits.ts';
import type { Entry } from './commits.ts';
import type { Context } from './context.ts';
import { draftChangelog, newChangelog } from './draft-changelog.ts';
import { commitsSince, tagExists } from './git.ts';
import { readManifest, repoUrl } from './package-json.ts';
import { tagFormat } from './tags.ts';
import { findPackages } from './workspace.ts';
import type { Package } from './workspace.ts';

async function repoOf({ root, pkg }: { root: string; pkg: Package }): Promise<string> {
  const repo = repoUrl(await readManifest(pkg.dir)) ?? repoUrl(await readManifest(root));
  if (repo === null) {
    throw new Error(`${pkg.name}: set "repository" in package.json to link the changelog`);
  }
  return repo;
}

async function changelogOf({ root, pkg }: { root: string; pkg: Package }): Promise<string> {
  const existing = await readFile(join(pkg.dir, 'CHANGELOG.md'), 'utf8').catch(() => null);
  return existing ?? newChangelog({ name: pkg.name, repo: await repoOf({ root, pkg }) });
}

async function entriesOf({
  context,
  pkg,
  from,
}: {
  context: Context;
  pkg: Package;
  from: string | null;
}): Promise<Entry[]> {
  const commits = await commitsSince({ run: context.run, cwd: context.root, from, path: pkg.path });
  return commits.flatMap((raw) => {
    const commit = parseCommit(raw);
    const entry = commit === null ? null : entryOf(commit);
    return entry === null ? [] : [entry];
  });
}

export async function draft(context: Context): Promise<void> {
  const { root, run, log, dryRun, packageName } = context;
  const { monorepo, packages } = await findPackages({ root, name: packageName });
  for (const pkg of packages) {
    const tag = tagFormat({ monorepo, name: pkg.name })(pkg.version);
    const from = (await tagExists({ run, cwd: root, tag })) ? tag : null;
    const entries = await entriesOf({ context, pkg, from });
    if (entries.length === 0) {
      log(`${pkg.name}: no changes since ${from ?? 'the first commit'}`);
      continue;
    }
    const drafted = draftChangelog({ changelog: await changelogOf({ root, pkg }), entries });
    const path = join(pkg.path, 'CHANGELOG.md');
    if (dryRun) {
      log(`${pkg.name}: would write ${path}\n${drafted}`);
      continue;
    }
    await writeFile(join(pkg.dir, 'CHANGELOG.md'), drafted);
    log(
      `${pkg.name}: drafted ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} in ${path}`,
    );
  }
}
