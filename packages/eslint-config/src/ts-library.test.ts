import { expect, it } from 'vitest';

import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';
import { tsLibrary } from './ts-library.ts';

const linter = createLinter(tsLibrary);

it('fails lint on a relative import with an extension', async () => {
  expect(await ruleIdsFor({ linter, file: 'ts-library/with-extension.ts' })).toContain(
    'import-x/extensions',
  );
});

it.each([
  ['a relative import without an extension', 'ts-library/without-extension.ts'],
  ['a script reading browser and Node globals', 'ts-library/globals.js'],
])('passes lint on %s', async (_case, file) => {
  expect(await ruleIdsFor({ linter, file })).toEqual([]);
});
