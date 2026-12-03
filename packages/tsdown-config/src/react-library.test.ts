import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publint } from 'publint';
import { build } from 'tsdown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { reactLibrary } from './react-library.ts';

const fixtures = join(import.meta.dirname, '../fixtures');
const entry = [join(fixtures, 'use-is-mounted.ts'), join(fixtures, 'greeting.tsx')];
const scripts = ['use-is-mounted.mjs', 'use-is-mounted.cjs', 'greeting.mjs', 'greeting.cjs'];

const manifest = {
  name: 'fixture',
  version: '1.0.0',
  type: 'module',
  exports: {
    '.': {
      import: { types: './dist/use-is-mounted.d.mts', default: './dist/use-is-mounted.mjs' },
      require: { types: './dist/use-is-mounted.d.cts', default: './dist/use-is-mounted.cjs' },
    },
  },
  files: ['dist'],
  peerDependencies: { react: '>=18' },
  engines: { node: '>=22' },
};

let pkgDir: string;

const outDir = () => join(pkgDir, 'dist');
const read = (file: string) => readFile(join(outDir(), file), 'utf8');

beforeAll(async () => {
  pkgDir = await mkdtemp(join(tmpdir(), 'tsdown-config-'));
  await writeFile(join(pkgDir, 'package.json'), JSON.stringify(manifest));
  await build({ ...reactLibrary, entry, outDir: outDir(), config: false, logLevel: 'error' });
});

afterAll(() => rm(pkgDir, { recursive: true, force: true }));

describe('react-library preset', () => {
  it('emits ESM, CommonJS and declarations', async () => {
    expect((await readdir(outDir())).sort()).toEqual([
      'greeting.cjs',
      'greeting.d.cts',
      'greeting.d.mts',
      'greeting.mjs',
      'use-is-mounted.cjs',
      'use-is-mounted.d.cts',
      'use-is-mounted.d.mts',
      'use-is-mounted.mjs',
    ]);
  });

  it.each(scripts)('starts %s with a single use client directive', async (file) => {
    const code = await read(file);

    expect(code.split('\n')[0]).toMatch(/^['"]use client['"];$/);
    expect(code.match(/use client/g)).toHaveLength(1);
  });

  it.each(['use-is-mounted.d.mts', 'greeting.d.mts'])(
    'keeps %s free of directives',
    async (file) => {
      expect(await read(file)).not.toMatch(/use client/);
    },
  );

  it('imports React instead of bundling it', async () => {
    expect(await read('use-is-mounted.mjs')).toMatch(/from "react"/);
    expect(await read('use-is-mounted.cjs')).toMatch(/require\("react"\)/);
  });

  it('imports the JSX runtime instead of bundling it', async () => {
    expect(await read('greeting.mjs')).toMatch(/from "react\/jsx-runtime"/);
    expect(await read('greeting.cjs')).toMatch(/require\("react\/jsx-runtime"\)/);
  });

  it('passes publint', async () => {
    const { messages } = await publint({ pkgDir, strict: true });

    expect(messages).toEqual([]);
  });
});
