import type { UserConfig } from 'tsdown';

// Node 22 and later can require() ESM, so CommonJS output isn't needed.
export const tsLibrary = {
  entry: 'src/index.ts',
  format: ['esm'],
  platform: 'neutral',
  dts: true,
} as const satisfies UserConfig;
