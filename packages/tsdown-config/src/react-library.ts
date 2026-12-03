import type { Rolldown, UserConfig } from 'tsdown';

const USE_CLIENT = /^['"]use client['"];?/;
const DECLARATION = /\.d\.[cm]?ts$/;

// A banner would duplicate the directive Rolldown keeps from the entry, so add it only when missing.
const useClient = {
  name: 'use-client',
  renderChunk(code, chunk) {
    if (DECLARATION.test(chunk.fileName) || USE_CLIENT.test(code)) {
      return null;
    }

    return `'use client';\n${code}`;
  },
} as const satisfies Rolldown.Plugin;

export const reactLibrary = {
  entry: 'src/index.ts',
  format: ['esm', 'cjs'],
  platform: 'neutral',
  fixedExtension: true,
  dts: true,
  plugins: [useClient],
  deps: { neverBundle: [/^react($|\/)/, /^react-dom($|\/)/] },
} as const satisfies UserConfig;
