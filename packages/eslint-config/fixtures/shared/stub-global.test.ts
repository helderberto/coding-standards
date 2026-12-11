import { expect, it, vi } from 'vitest';

it('reads the viewport', () => {
  vi.stubGlobal('innerWidth', 360);

  expect(innerWidth).toBe(360);
});
