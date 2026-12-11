import eslintReact from '@eslint-react/eslint-plugin';
import { defineConfig } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import playwright from 'eslint-plugin-playwright';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import globals from 'globals';

import { base, BUNDLED_EXTENSIONS, E2E_FILES, TEST_FILES } from './base.ts';

// Testing Library's waitFor waits up to 4s by default, vi.waitFor only 1s, which a busy machine misses.
const NO_VI_WAIT_FOR = {
  object: 'vi',
  property: 'waitFor',
  message: "Use Testing Library's waitFor, which waits up to 4s; vi.waitFor waits only 1s.",
} as const;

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
  jsxA11y.configs.recommended,
  { ignores: TEST_FILES, rules: { 'helderberto/no-render-helpers': 'error' } },
  { files: ['**/*.tsx'], rules: { 'helderberto/props-interface': 'error' } },
  {
    rules: {
      '@eslint-react/dom-no-missing-button-type': 'error',
      '@eslint-react/dom-no-unsafe-target-blank': 'error',
      '@eslint-react/no-unstable-context-value': 'error',
      '@eslint-react/no-unstable-default-props': 'error',
    },
  },
  { files: TEST_FILES, ignores: E2E_FILES, ...testingLibrary.configs['flat/react'] },
  {
    files: TEST_FILES,
    ignores: E2E_FILES,
    rules: {
      'no-restricted-properties': ['error', NO_VI_WAIT_FOR],
      'testing-library/prefer-user-event': 'error',
      'testing-library/prefer-user-event-setup': 'error',
    },
  },
  { files: E2E_FILES, ...playwright.configs['flat/recommended'] },
  {
    files: E2E_FILES,
    rules: {
      'playwright/no-get-by-title': 'error',
      'playwright/prefer-native-locators': 'error',
    },
  },
);
