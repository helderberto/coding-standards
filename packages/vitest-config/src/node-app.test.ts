import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';

describe('node-app preset', () => {
  it('turns on globals and resets mocks, envs and globals between tests', () => {
    expect(nodeApp.test).toMatchObject({
      globals: true,
      mockReset: true,
      restoreMocks: true,
      unstubEnvs: true,
      unstubGlobals: true,
    });
  });

  it('measures coverage with v8', () => {
    expect(nodeApp.test?.coverage).toEqual({ provider: 'v8' });
  });

  it('runs in node with no setup files', () => {
    expect(nodeApp.test?.environment).toBeUndefined();
    expect(nodeApp.test?.setupFiles).toBeUndefined();
  });
});
