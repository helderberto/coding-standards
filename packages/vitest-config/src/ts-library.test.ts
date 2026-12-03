import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { tsLibrary } from './ts-library.ts';

describe('ts-library preset', () => {
  it('runs in node, like node-app', () => {
    expect(tsLibrary).toEqual(nodeApp);
    expect(tsLibrary.test?.environment).toBeUndefined();
  });
});
