import type { ViteUserConfig } from 'vitest/config';

export const base: ViteUserConfig = {
  test: {
    globals: true,
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    coverage: { provider: 'v8' },
  },
};
