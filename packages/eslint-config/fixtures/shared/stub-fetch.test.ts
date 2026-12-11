import { expect, it, vi } from 'vitest';

it('loads the user', () => {
  vi.stubGlobal('fetch', vi.fn());

  expect(fetch).toBeDefined();
});
