import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publint } from 'publint';
import { build } from 'tsdown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { tsLibrary } from './ts-library.ts';

const entry = [join(import.meta.dirname, '../fixtures/clamp.ts')];

const manifest = {
  name: 'fixture',
  version: '1.0.0',
  type: 'module',
  exports: { '.': { types: './dist/clamp.d.ts', default: './dist/clamp.js' } },
  files: ['dist'],
  engines: { node: '>=22' },
};

let pkgDir: string;

const outDir = () => join(pkgDir, 'dist');

beforeAll(async () => {
  pkgDir = await mkdtemp(join(tmpdir(), 'tsdown-config-ts-library-'));
  await writeFile(join(pkgDir, 'package.json'), JSON.stringify(manifest));
  await build({ ...tsLibrary, entry, outDir: outDir(), config: false, logLevel: 'error' });
});

afterAll(() => rm(pkgDir, { recursive: true, force: true }));

describe('ts-library preset', () => {
  it('emits ESM and declarations only', async () => {
    expect((await readdir(outDir())).sort()).toEqual(['clamp.d.ts', 'clamp.js']);
  });

  it('adds no directive', async () => {
    expect(await readFile(join(outDir(), 'clamp.js'), 'utf8')).not.toMatch(/use client/);
  });

  it('passes publint', async () => {
    const { messages } = await publint({ pkgDir, strict: true });

    expect(messages).toEqual([]);
  });
});
