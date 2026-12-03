import { join } from 'node:path';
import { resolveConfig } from 'vite';
import { describe, expect, it } from 'vitest';

import { reactApp } from './react-app.ts';

const root = join(import.meta.dirname, 'fixture-app');

const resolve = () => resolveConfig({ ...reactApp({ root }), configFile: false }, 'serve');

describe('react-app vite config', () => {
  it('adds the React plugin', async () => {
    const { plugins } = await resolve();

    expect(plugins.map(({ name }) => name)).toContain('vite:react-refresh');
  });

  it('resolves @/ to the src folder of the given root', async () => {
    const { resolve: resolved } = await resolve();

    expect(resolved.alias).toContainEqual(
      expect.objectContaining({ find: '@', replacement: join(root, 'src') }),
    );
  });
});
