import { nodeApp } from '@helderberto/eslint-config/node-app';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(
  globalIgnores(['**/dist/', '**/fixtures/', '**/templates/', '.claude/']),
  ...nodeApp,
);
