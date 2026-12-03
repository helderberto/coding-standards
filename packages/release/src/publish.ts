import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { PACKAGE_MANAGERS } from './constants.ts';
import type { Context } from './context.ts';
import type { Run } from './runner.ts';
import { findPackages, packageManagerOf } from './workspace.ts';
import type { Package } from './workspace.ts';

async function isPublished({ run, pkg }: { run: Run; pkg: Package }): Promise<boolean> {
  const spec = `${pkg.name}@${pkg.version}`;
  const found = await run({ cmd: 'npm', args: ['view', spec, 'version'], cwd: pkg.dir }).catch(
    () => '',
  );
  return found.trim() === pkg.version;
}

// pnpm pack resolves workspace: and catalog: versions; npm publish keeps trusted publishing.
async function publishPacked({ context, pkg }: { context: Context; pkg: Package }): Promise<void> {
  const destination = await mkdtemp(join(tmpdir(), 'release-pack-'));
  try {
    await context.run({
      cmd: 'pnpm',
      args: ['pack', '--pack-destination', destination],
      cwd: pkg.dir,
    });
    const tarball = (await readdir(destination)).find((file) => file.endsWith('.tgz'));
    if (tarball === undefined) {
      throw new Error(`${pkg.name}: pnpm pack wrote no tarball`);
    }
    const args = ['publish', join(destination, tarball)];
    await context.run({
      cmd: 'npm',
      args: context.dryRun ? [...args, '--dry-run'] : args,
      cwd: pkg.dir,
      interactive: true,
    });
  } finally {
    await rm(destination, { recursive: true, force: true });
  }
}

export async function publish(context: Context): Promise<void> {
  const { root, run, log, dryRun, packageName } = context;
  const { packages } = await findPackages({ root, name: packageName });
  const packageManager = await packageManagerOf(root);
  for (const pkg of packages) {
    if (pkg.private) {
      log(`${pkg.name}: private, not published`);
      continue;
    }
    if (await isPublished({ run, pkg })) {
      log(`${pkg.name}: ${pkg.version} is already published`);
      continue;
    }
    if (packageManager === PACKAGE_MANAGERS.pnpm) {
      await publishPacked({ context, pkg });
    } else {
      await run({
        cmd: 'npm',
        args: dryRun ? ['publish', '--dry-run'] : ['publish'],
        cwd: pkg.dir,
        interactive: true,
      });
    }
    log(`${pkg.name}: ${dryRun ? 'would publish' : 'published'} ${pkg.version}`);
  }
}
