import { reactApp } from '@helderberto/vitest-config/react-app';
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  reactApp,
  defineConfig({
    resolve: { tsconfigPaths: true },
    // Playwright runs e2e/.
    test: { exclude: [...configDefaults.exclude, 'e2e/**'] },
  }),
);
