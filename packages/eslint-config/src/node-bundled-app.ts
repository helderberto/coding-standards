import globals from 'globals';

import { defineConfig } from 'eslint/config';

import { base, BUNDLED_EXTENSIONS } from './base.ts';
import { nodeAsync } from './node.ts';

// A bundler, such as tsdown, resolves the imports before Node runs the code.
export const nodeBundledApp = defineConfig(
  base({
    extensions: BUNDLED_EXTENSIONS,
    globals: globals.node,
  }),
  nodeAsync,
);
