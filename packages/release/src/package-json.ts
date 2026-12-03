import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export type Manifest = Readonly<Record<string, unknown>>;

function isManifest(value: unknown): value is Manifest {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function readManifest(dir: string): Promise<Manifest> {
  const value: unknown = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));
  if (!isManifest(value)) {
    throw new Error(`${join(dir, 'package.json')} is not an object`);
  }
  return value;
}

export function stringField({ manifest, key }: { manifest: Manifest; key: string }): string | null {
  const value = manifest[key];
  return typeof value === 'string' ? value : null;
}

export function stringList(value: unknown): string[] {
  if (isManifest(value)) {
    return stringList(value['packages']);
  }
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}

export function repoUrl(manifest: Manifest): string | null {
  const repository = manifest['repository'];
  const url = isManifest(repository) ? repository['url'] : repository;
  if (typeof url !== 'string') {
    return null;
  }
  const shorthand = /^(?:github:)?([\w.-]+\/[\w.-]+)$/.exec(url);
  if (shorthand) {
    return `https://github.com/${shorthand[1]}`;
  }
  return url.replace(/^git\+/, '').replace(/\.git$/, '');
}
