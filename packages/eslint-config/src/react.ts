import eslintReact from '@eslint-react/eslint-plugin';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

import { base } from './base.ts';

const SCRIPT_EXTENSIONS = { js: 'never', jsx: 'never', ts: 'never', tsx: 'never' } as const;
const hooks = reactHooks.configs.flat.recommended;
const eslintReactRules = eslintReact.rules ?? {};

// @eslint-react ports the React team's hook rules. Keep the originals, so each problem reports once.
const duplicateHookRules = Object.keys(hooks.rules ?? {})
  .map((ruleId) => ruleId.replace('react-hooks/', ''))
  .filter((name) => name in eslintReactRules)
  .map((name) => [`@eslint-react/${name}`, 'off'] as const);

export const react = defineConfig(
  base({
    extensions: ['error', 'always', { ignorePackages: true, pattern: SCRIPT_EXTENSIONS }],
    globals: globals.browser,
  }),
  eslintReact.configs['recommended-typescript'],
  hooks,
  { rules: Object.fromEntries(duplicateHookRules) },
);
