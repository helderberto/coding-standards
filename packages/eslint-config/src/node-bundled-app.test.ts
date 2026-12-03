import { expect, it } from 'vitest';

import { nodeBundledApp } from './node-bundled-app.ts';
import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';

const linter = createLinter(nodeBundledApp);

it('fails lint on a relative import with an extension', async () => {
  expect(await ruleIdsFor({ linter, file: 'node-bundled-app/with-extension.ts' })).toContain(
    'import-x/extensions',
  );
});

it.each([
  ['a relative import without an extension', 'node-bundled-app/without-extension.ts'],
  ['a script reading Node globals', 'node-bundled-app/globals.js'],
])('passes lint on %s', async (_case, file) => {
  expect(await ruleIdsFor({ linter, file })).toEqual([]);
});
