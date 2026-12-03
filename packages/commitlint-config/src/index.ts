import conventional from '@commitlint/config-conventional';
import type { UserConfig } from '@commitlint/types';

// commitlint resolves the string parserPreset from this file, so it must be our own dependency.
export const config = {
  ...conventional,
  rules: { ...conventional.rules },
} satisfies UserConfig;

// commitlint loads a shared config through its default export.
export default config;
