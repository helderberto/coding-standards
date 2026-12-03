import { defineConfig } from 'vitest/config';

export const base = defineConfig({
  test: {
    globals: true,
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    coverage: { provider: 'v8' },
  },
});
