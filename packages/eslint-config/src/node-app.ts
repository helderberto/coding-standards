import globals from 'globals';

import { base } from './base.ts';

// Node runs TypeScript natively only when a relative import names the .ts file.
// A #/ import resolves through package.json `imports`, which names the file itself.
export const nodeApp = base({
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
});
