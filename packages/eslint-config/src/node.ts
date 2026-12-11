import { defineConfig } from 'eslint/config';

import { CONFIG_FILES } from './base.ts';

// A promise nobody awaits fails silently, and an unhandled rejection stops Node.
// These rules need type information, so they read each file's tsconfig.
export const nodeAsync = defineConfig({
  files: ['**/*.{ts,mts,cts}'],
  ignores: CONFIG_FILES,
  languageOptions: { parserOptions: { projectService: true } },
  rules: {
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/only-throw-error': 'error',
    '@typescript-eslint/return-await': ['error', 'in-try-catch'],
  },
});
