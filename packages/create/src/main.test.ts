import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main } from './main.ts';

let root = '';
let lines: string[] = [];

const run = (argv: string[]) => main({ argv, root, log: (line) => lines.push(line) });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'create-'));
  lines = [];
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('main', () => {
  it('starts a project the way standards create does', async () => {
    expect(await run(['ts-library', 'widget'])).toBe(0);
    await expect(access(join(root, 'widget', 'package.json'))).resolves.toBeUndefined();
    expect(lines[0]).toBe('Created widget');
  });

  it('lists the profiles when given none', async () => {
    expect(await run([])).toBe(0);
    expect(lines[0]).toMatch(/^node-app: /);
  });
});
