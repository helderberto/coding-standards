import type { Config } from 'prettier';

export const config = {
  semi: true,
  singleQuote: true,
  printWidth: 100,
} as const satisfies Config;

// Prettier loads a shared config through its default export.
export default config;
