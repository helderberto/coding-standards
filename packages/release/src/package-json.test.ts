import { describe, expect, it } from 'vitest';

import { repoUrl, stringList } from './package-json.ts';

describe('repoUrl', () => {
  it('reads the web URL from a repository object', () => {
    expect(
      repoUrl({ repository: { type: 'git', url: 'git+https://github.com/me/tool.git' } }),
    ).toBe('https://github.com/me/tool');
  });

  it('expands GitHub shorthands', () => {
    expect(repoUrl({ repository: 'me/tool' })).toBe('https://github.com/me/tool');
    expect(repoUrl({ repository: 'github:me/tool' })).toBe('https://github.com/me/tool');
  });

  it('finds none without a repository', () => {
    expect(repoUrl({})).toBeNull();
  });
});

describe('stringList', () => {
  it('reads npm workspaces as an array or an object', () => {
    expect(stringList(['a', 1])).toEqual(['a']);
    expect(stringList({ packages: ['b'] })).toEqual(['b']);
    expect(stringList(undefined)).toEqual([]);
  });
});
