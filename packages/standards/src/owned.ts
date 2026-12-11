import { access, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { FILES_DIR, dotName } from './paths.ts';

const NODE_ONLY = new Set(['.npmrc']);

interface OwnedFile {
  readonly name: string;
  readonly content: string;
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  );
}

async function ownedFiles(root: string): Promise<OwnedFile[]> {
  const isNode = await exists(join(root, 'package.json'));
  const sources = (await readdir(FILES_DIR)).toSorted();
  const files = await Promise.all(
    sources.map(async (source) => ({
      name: dotName(source),
      content: await readFile(join(FILES_DIR, source), 'utf8'),
    })),
  );
  return files.filter((file) => isNode || !NODE_ONLY.has(file.name));
}

async function differs({ root, file }: { root: string; file: OwnedFile }): Promise<boolean> {
  const current = await readFile(join(root, file.name), 'utf8').catch(() => null);
  return current !== file.content;
}

async function drifted(root: string): Promise<OwnedFile[]> {
  const files = await ownedFiles(root);
  const flags = await Promise.all(files.map((file) => differs({ root, file })));
  return files.filter((_, index) => flags[index]);
}

export async function drift(root: string): Promise<string[]> {
  return (await drifted(root)).map((file) => file.name);
}

export async function sync(root: string): Promise<string[]> {
  const files = await drifted(root);
  await Promise.all(files.map((file) => writeFile(join(root, file.name), file.content)));
  return files.map((file) => file.name);
}
