import globals from 'globals';

import { base, BUNDLED_EXTENSIONS } from './base.ts';

// A bundler, such as tsdown, resolves the imports before Node runs the code.
export const nodeBundledApp = base({
  extensions: BUNDLED_EXTENSIONS,
  globals: globals.node,
});
