import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PACKAGE_MANAGER_FIELD } from './manager.ts';
import type { PackageManager } from './manager.ts';

interface Details {
  readonly dir: string;
  readonly pm: PackageManager;
  readonly repository?: string | undefined;
  readonly description?: string | undefined;
}

function repositoryOf(repository: string | undefined) {
  return repository ? { type: 'git', url: `git+https://github.com/${repository}.git` } : undefined;
}

// Rebuilt in the template's key order, so packageManager, description and repository sit where npm puts them.
export async function writeManifest({ dir, pm, repository, description }: Details) {
  const path = join(dir, 'package.json');
  const manifest: unknown = JSON.parse(await readFile(path, 'utf8'));
  const fields = {
    packageManager: PACKAGE_MANAGER_FIELD[pm],
    description,
    repository: repositoryOf(repository),
  };
  const merged = Object.fromEntries(
    Object.entries({ ...Object(manifest), ...fields }).filter(([, value]) => value !== undefined),
  );
  await writeFile(path, `${JSON.stringify(merged, null, 2)}\n`);
}

export async function describeInReadme({ dir, description }: Pick<Details, 'dir' | 'description'>) {
  if (description) {
    await appendFile(join(dir, 'README.md'), `\n${description}\n`);
  }
}
