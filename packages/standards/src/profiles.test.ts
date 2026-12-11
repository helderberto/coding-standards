import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { PROFILES } from './profiles.ts';

const GUIDE = join(import.meta.dirname, '../../../docs/creating-projects.md');

describe('PROFILES', () => {
  it('each has a row in the guide, so readers can pick it', async () => {
    const guide = await readFile(GUIDE, 'utf8');

    for (const profile of Object.keys(PROFILES)) {
      expect(guide).toContain(`| \`${profile}\``);
    }
  });
});
