import { fileURLToPath } from 'node:url';

import type { ViteUserConfig } from 'vitest/config';

import { base } from './base.ts';

// Resolved through the exports map so the path points into dist under npm and pnpm alike.
const setupFile = fileURLToPath(import.meta.resolve('@helderberto/vitest-config/react-setup'));

export const react: ViteUserConfig = {
  ...base,
  test: {
    ...base.test,
    environment: 'jsdom',
    setupFiles: [setupFile],
  },
};
