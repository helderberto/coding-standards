import conventional from '@commitlint/config-conventional';
import type { UserConfig } from '@commitlint/types';

// commitlint resolves the string parserPreset from this file, so it must be our own dependency.
export const config = {
  ...conventional,
  rules: {
    ...conventional.rules,
    // Style-only rules that block agents without helping the changelog.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
    'subject-case': [0],
    'subject-full-stop': [0],
  },
} satisfies UserConfig;

// commitlint loads a shared config through its default export.
export default config;
