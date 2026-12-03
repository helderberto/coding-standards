import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { nodeBundledApp } from './node-bundled-app.ts';

describe('node-bundled-app preset', () => {
  it('runs in node, like node-app', () => {
    expect(nodeBundledApp).toEqual(nodeApp);
    expect(nodeBundledApp.test?.environment).toBeUndefined();
  });
});
