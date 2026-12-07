import eslintReact from '@eslint-react/eslint-plugin';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import globals from 'globals';

import { base, BUNDLED_EXTENSIONS, TEST_FILES } from './base.ts';

// Playwright and Cypress specs query through `page` or `cy`, not Testing Library.
const E2E_FILES = ['**/e2e/**', '**/playwright/**', '**/cypress/**'];

const hooks = reactHooks.configs.flat.recommended;
const eslintReactRules = eslintReact.rules ?? {};

// @eslint-react ports the React team's hook rules. Keep the originals, so each problem reports once.
const duplicateHookRules = Object.keys(hooks.rules ?? {})
  .map((ruleId) => ruleId.replace('react-hooks/', ''))
  .filter((name) => name in eslintReactRules)
  .map((name) => [`@eslint-react/${name}`, 'off'] as const);

export const react = defineConfig(
  base({
    extensions: BUNDLED_EXTENSIONS,
    globals: globals.browser,
  }),
  eslintReact.configs['recommended-typescript'],
  hooks,
  { rules: Object.fromEntries(duplicateHookRules) },
  { files: TEST_FILES, ignores: E2E_FILES, ...testingLibrary.configs['flat/react'] },
);
