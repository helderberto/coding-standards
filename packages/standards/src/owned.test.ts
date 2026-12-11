import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { drift, sync } from './owned.ts';

const NODE_FILES = ['.editorconfig', '.gitattributes', '.npmrc'];
const GO_FILES = ['.editorconfig', '.gitattributes'];

let root = '';

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'standards-owned-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('drift', () => {
  it('reports every missing file in a Node project', async () => {
    await writeFile(join(root, 'package.json'), '{}');

    expect(await drift(root)).toEqual(NODE_FILES);
  });

  it('leaves out .npmrc without a package.json', async () => {
    expect(await drift(root)).toEqual(GO_FILES);
  });

  it('reports a file that differs from the standard', async () => {
    await sync(root);
    await writeFile(join(root, '.gitattributes'), '* text=auto\n');

    expect(await drift(root)).toEqual(['.gitattributes']);
  });
});

describe('sync', () => {
  it('writes every file, so nothing drifts', async () => {
    await writeFile(join(root, 'package.json'), '{}');

    expect(await sync(root)).toEqual(NODE_FILES);
    expect(await drift(root)).toEqual([]);
    expect(await readFile(join(root, '.npmrc'), 'utf8')).toContain('save-exact=true');
  });

  it('writes nothing the second time', async () => {
    await sync(root);

    expect(await sync(root)).toEqual([]);
  });
});
