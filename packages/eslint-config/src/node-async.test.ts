import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { nodeBundledApp } from './node-bundled-app.ts';
import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';

describe.each([
  ['node-app', nodeApp],
  ['node-bundled-app', nodeBundledApp],
] as const)('%s preset', (name, preset) => {
  const linter = createLinter(preset);

  it.each([
    ['a promise nobody awaits', 'floating-promise.ts', '@typescript-eslint/no-floating-promises'],
    [
      'an async callback to forEach',
      'misused-promise.ts',
      '@typescript-eslint/no-misused-promises',
    ],
    ['a thrown string', 'throw-string.ts', '@typescript-eslint/only-throw-error'],
  ])('fails lint on %s', async (_case, file, ruleId) => {
    expect(await ruleIdsFor({ linter, file: `${name}/${file}` })).toContain(ruleId);
  });

  it('passes lint on awaited promises', async () => {
    expect(await ruleIdsFor({ linter, file: `${name}/awaited.ts` })).toEqual([]);
  });
});
