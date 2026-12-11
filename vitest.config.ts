import { nodeApp } from '@helderberto/vitest-config/node-app';
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  nodeApp,
  defineConfig({
    test: {
      exclude: [...configDefaults.exclude, '.claude/**', '**/fixtures/**', '**/templates/**'],
    },
  }),
);
