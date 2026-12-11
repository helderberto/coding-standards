import globals from 'globals';

import { defineConfig } from 'eslint/config';

import { base } from './base.ts';
import { nodeAsync } from './node.ts';

// Node runs TypeScript natively only when a relative import names the .ts file.
// A #/ import resolves through package.json `imports`, which names the file itself.
export const nodeApp = defineConfig(
  base({
    extensions: [
      'error',
      'always',
      {
        ignorePackages: true,
        pattern: { js: 'never' },
        pathGroupOverrides: [{ pattern: '#/**', action: 'ignore' }],
      },
    ],
    globals: globals.node,
  }),
  nodeAsync,
);
