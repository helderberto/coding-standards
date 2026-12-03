import { existsSync } from 'node:fs';
import { isAbsolute } from 'node:path';

import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { reactApp } from './react-app.ts';
import { reactLibrary } from './react-library.ts';

const presets = { 'react-app': reactApp, 'react-library': reactLibrary } as const;

describe.each(Object.entries(presets))('%s preset', (_name, preset) => {
  it('keeps the node-app test options', () => {
    expect(preset.test).toMatchObject(nodeApp.test ?? {});
  });

  it('runs in jsdom', () => {
    expect(preset.test?.environment).toBe('jsdom');
  });

  it('points setupFiles at the built setup file by absolute path', () => {
    const [setupFile, ...rest] = [preset.test?.setupFiles ?? []].flat();

    expect(rest).toEqual([]);
    expect(setupFile).toMatch(/\/dist\/react-setup\.js$/);
    expect(isAbsolute(setupFile ?? '')).toBe(true);
    expect(existsSync(setupFile ?? '')).toBe(true);
  });
});
