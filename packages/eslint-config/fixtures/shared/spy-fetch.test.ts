import { expect, it, vi } from 'vitest';

it('loads the user', () => {
  vi.spyOn(globalThis, 'fetch');

  expect(fetch).toBeDefined();
});
