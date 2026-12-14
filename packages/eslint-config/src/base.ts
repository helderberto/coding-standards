import js from '@eslint/js';
import type { Linter } from 'eslint';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

import { maxParams } from './max-params.ts';
import { noRenderHelpers } from './no-render-helpers.ts';
import { propsInterface } from './props-interface.ts';
import {
  NO_ENUMS,
  NO_EXPORT_ALL,
  NO_FETCH_MOCKS,
  NO_LET,
  NO_PARENT_IMPORTS,
  NO_PUSH,
} from './syntax.ts';

export const TEST_FILES = ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'];
// Playwright and Cypress specs query through `page` or `cy`, and run outside Vitest.
export const E2E_FILES = ['**/e2e/**', '**/playwright/**', '**/cypress/**'];
// Tools such as ESLint, Vite and Vitest read a config file's default export.
export const CONFIG_FILES = ['**/*.config.*'];
const MODULE_EXTENSIONS = ['.ts', '.tsx', '.cts', '.mts', '.js', '.jsx', '.cjs', '.mjs'];

// A bundler resolves relative imports without an extension; other files, such as CSS, keep theirs.
export const BUNDLED_EXTENSIONS: Linter.RuleEntry = [
  'error',
  'always',
  { ignorePackages: true, pattern: { js: 'never', jsx: 'never', ts: 'never', tsx: 'never' } },
];

interface BaseOptions {
  extensions: Linter.RuleEntry;
  globals: Linter.Globals;
}

export const base = ({ extensions, globals }: BaseOptions) =>
  defineConfig(
    js.configs.recommended,
    tseslint.configs.strict,
    {
      languageOptions: { globals },
      plugins: {
        'import-x': importX,
        helderberto: {
          rules: {
            'max-params': maxParams,
            'no-render-helpers': noRenderHelpers,
            'props-interface': propsInterface,
          },
        },
      },
      settings: {
        'import-x/extensions': MODULE_EXTENSIONS,
        'import-x/resolver-next': [createTypeScriptImportResolver()],
      },
      rules: {
        '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
        'helderberto/max-params': 'error',
        'import-x/extensions': extensions,
        'import-x/no-cycle': 'error',
        'import-x/no-default-export': 'error',
        'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
        'no-else-return': ['error', { allowElseIf: false }],
        'no-lonely-if': 'error',
        'no-restricted-syntax': [
          'error',
          NO_ENUMS,
          NO_EXPORT_ALL,
          NO_PARENT_IMPORTS,
          NO_LET,
          NO_PUSH,
        ],
        'no-eval': 'error',
        'no-implied-eval': 'error',
        'no-new-func': 'error',
        'prefer-const': 'error',
      },
    },
    {
      files: TEST_FILES,
      rules: {
        'no-restricted-syntax': [
          'error',
          NO_ENUMS,
          NO_EXPORT_ALL,
          NO_PARENT_IMPORTS,
          NO_FETCH_MOCKS,
        ],
      },
    },
    { files: TEST_FILES, ignores: E2E_FILES, ...vitest.configs.recommended },
    {
      files: TEST_FILES,
      ignores: E2E_FILES,
      rules: {
        'vitest/expect-expect': [
          'error',
          { assertFunctionNames: ['expect', 'assert', 'expectTypeOf', 'assertType'] },
        ],
      },
    },
    { files: CONFIG_FILES, rules: { 'import-x/no-default-export': 'off' } },
    prettier,
    // eslint-config-prettier turns curly off, though 'all' never conflicts with Prettier.
    { rules: { curly: ['error', 'all'] } },
  );
