import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const manifest: unknown = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

describe('engines', () => {
  it('requires npm 11, since npm 10 crashes installing tsdown', () => {
    expect(manifest).toMatchObject({ engines: { node: '>=22.18', npm: '>=11' } });
  });
});
