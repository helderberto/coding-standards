import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const tsc = join(dirname(require.resolve('@typescript/native/package.json')), 'bin', 'tsc');
const fixtures = fileURLToPath(new URL('../fixtures', import.meta.url));

const compile = (fixture: string) => {
  const { status, stdout } = spawnSync(
    process.execPath,
    [tsc, '-p', join(fixtures, fixture), '--noEmit', '--pretty', 'false'],
    { encoding: 'utf8' },
  );

  return { status, errors: [...stdout.matchAll(/error (TS\d+)/g)].map((match) => match[1]) };
};

const passing = [
  'node-app/valid',
  'react-app/valid',
  'react-library/valid',
  'node-app/vitest-globals',
  'react-app/vitest-globals',
  'react-library/vitest-globals',
  'react-app/jest-dom',
  'react-library/jest-dom',
  'ts-library/valid',
  'ts-library/vitest-globals',
  'ts-library/dom',
  'node-bundled-app/valid',
  'node-bundled-app/vitest-globals',
] as const;

const failing = [
  { fixture: 'node-app/extensionless-import', code: 'TS2835' },
  { fixture: 'node-app/enum', code: 'TS1294' },
  { fixture: 'node-app/unchecked-index', code: 'TS2322' },
  { fixture: 'node-app/type-import-without-type', code: 'TS1484' },
  { fixture: 'react-app/unchecked-index', code: 'TS2322' },
  { fixture: 'react-library/ts-extension-import', code: 'TS5097' },
  { fixture: 'react-library/unchecked-index', code: 'TS2322' },
  { fixture: 'ts-library/ts-extension-import', code: 'TS5097' },
  { fixture: 'ts-library/unchecked-index', code: 'TS2322' },
  { fixture: 'node-bundled-app/ts-extension-import', code: 'TS5097' },
  { fixture: 'node-bundled-app/unchecked-index', code: 'TS2322' },
  { fixture: 'node-bundled-app/no-dom', code: 'TS2584' },
] as const;

describe('tsconfig presets', () => {
  it.each(passing)('compiles %s', (fixture) => {
    expect(compile(fixture)).toEqual({ status: 0, errors: [] });
  });

  it.each(failing)('rejects $fixture with $code', ({ fixture, code }) => {
    expect(compile(fixture).errors).toEqual([code]);
  });
});
