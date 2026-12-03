import { describe, expect, it } from 'vitest';

import { tagFormat } from './tags.ts';

describe('tagFormat', () => {
  it('tags a single-package repo vX.Y.Z', () => {
    expect(tagFormat({ monorepo: false, name: 'tool' })('1.2.3')).toBe('v1.2.3');
  });

  it('tags a monorepo package <name>@x.y.z', () => {
    expect(tagFormat({ monorepo: true, name: '@me/tool' })('1.2.3')).toBe('@me/tool@1.2.3');
  });
});
