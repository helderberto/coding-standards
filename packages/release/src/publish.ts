import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { PACKAGE_MANAGERS } from './constants.ts';
import type { Context } from './context.ts';
import type { Run } from './runner.ts';
import { findPackages, packageManagerOf } from './workspace.ts';
import type { PackageManager } from './types.ts';
import type { Package } from './workspace.ts';

async function isPublished({ run, pkg }: { run: Run; pkg: Package }): Promise<boolean> {
  const spec = `${pkg.name}@${pkg.version}`;
  const found = await run({ cmd: 'npm', args: ['view', spec, 'version'], cwd: pkg.dir }).catch(
    () => '',
  );
  return found.trim() === pkg.version;
}

function publishArgs({ context, target }: { context: Context; target: string[] }): string[] {
  const otp = context.otp === undefined ? [] : [`--otp=${context.otp}`];
  return ['publish', ...target, ...(context.dryRun ? ['--dry-run'] : []), ...otp];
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
    await context.run({
      cmd: 'npm',
      args: publishArgs({ context, target: [join(destination, tarball)] }),
      cwd: pkg.dir,
      interactive: true,
    });
  } finally {
    await rm(destination, { recursive: true, force: true });
  }
}

interface PublishOne {
  context: Context;
  pkg: Package;
  packageManager: PackageManager;
}

async function publishOne({ context, pkg, packageManager }: PublishOne): Promise<void> {
  if (packageManager === PACKAGE_MANAGERS.pnpm) {
    await publishPacked({ context, pkg });
    return;
  }
  await context.run({
    cmd: 'npm',
    args: publishArgs({ context, target: [] }),
    cwd: pkg.dir,
    interactive: true,
  });
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

// The failure message, or undefined once published or skipped.
async function publishPackage({
  context,
  pkg,
  packageManager,
}: PublishOne): Promise<string | undefined> {
  const { run, log, dryRun } = context;
  if (pkg.private) {
    log(`${pkg.name}: private, not published`);
    return undefined;
  }
  if (await isPublished({ run, pkg })) {
    log(`${pkg.name}: ${pkg.version} is already published`);
    return undefined;
  }
  try {
    await publishOne({ context, pkg, packageManager });
    log(`${pkg.name}: ${dryRun ? 'would publish' : 'published'} ${pkg.version}`);
    return undefined;
  } catch (error) {
    log(`${pkg.name}: failed to publish ${pkg.version}: ${messageOf(error)}`);
    return `${pkg.name}@${pkg.version} failed to publish: ${messageOf(error)}`;
  }
}

// One package failing, such as a new one without trusted publishing, must not hold back the others.
export async function publish(context: Context): Promise<void> {
  const { packages } = await findPackages({ root: context.root, name: context.packageName });
  const packageManager = await packageManagerOf(context.root);
  const failures = await packages.reduce<Promise<string[]>>(async (previous, pkg) => {
    const done = await previous;
    const failure = await publishPackage({ context, pkg, packageManager });
    return failure === undefined ? done : [...done, failure];
  }, Promise.resolve([]));
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
}
