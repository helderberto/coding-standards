// @vitest-environment node
import { expect, it } from 'vitest';

it('loads in a test file that runs in node', async () => {
  await expect(import('./react-setup.ts')).resolves.toBeDefined();
});
