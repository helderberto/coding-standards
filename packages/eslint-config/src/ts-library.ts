import globals from 'globals';

import { base, BUNDLED_EXTENSIONS } from './base.ts';

// A library may run in browsers and in Node.
export const tsLibrary = base({
  extensions: BUNDLED_EXTENSIONS,
  globals: { ...globals.browser, ...globals.node },
});
