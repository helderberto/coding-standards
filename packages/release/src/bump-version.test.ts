import { describe, expect, it } from 'vitest';

import { bumpOf, bumpVersion } from './bump-version.ts';

describe('bumpOf', () => {
  it('takes the largest bump among the sections', () => {
    expect(bumpOf({ sections: ['Fixed', 'Added'], breaking: false })).toBe('minor');
    expect(bumpOf({ sections: ['Fixed', 'Security'], breaking: false })).toBe('patch');
    expect(bumpOf({ sections: ['Added', 'Removed'], breaking: false })).toBe('major');
    expect(bumpOf({ sections: ['Changed', 'Deprecated'], breaking: false })).toBe('minor');
  });

  it('makes any breaking entry a major bump', () => {
    expect(bumpOf({ sections: ['Fixed'], breaking: true })).toBe('major');
  });

  it('finds no bump without sections', () => {
    expect(bumpOf({ sections: [], breaking: false })).toBeNull();
  });
});

describe('bumpVersion', () => {
  it('follows SemVer from 1.0.0 on', () => {
    expect(bumpVersion({ current: '1.4.2', bump: 'major' })).toBe('2.0.0');
    expect(bumpVersion({ current: '1.4.2', bump: 'minor' })).toBe('1.5.0');
    expect(bumpVersion({ current: '1.4.2', bump: 'patch' })).toBe('1.4.3');
  });

  it('bumps the minor for a breaking change before 1.0.0', () => {
    expect(bumpVersion({ current: '0.3.1', bump: 'major' })).toBe('0.4.0');
    expect(bumpVersion({ current: '0.3.1', bump: 'minor' })).toBe('0.4.0');
    expect(bumpVersion({ current: '0.3.1', bump: 'patch' })).toBe('0.3.2');
  });

  it('refuses a version that is not x.y.z', () => {
    expect(() => bumpVersion({ current: '1.0', bump: 'patch' })).toThrow(
      '1.0 is not a x.y.z version',
    );
  });
});
