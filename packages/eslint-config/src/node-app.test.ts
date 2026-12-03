import { expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';

const linter = createLinter(nodeApp);

it.each([
  ['a relative import without an extension', 'node-app/no-extension.ts'],
  ['a relative import with .js instead of .ts', 'node-app/js-extension.ts'],
])('fails lint on %s', async (_case, file) => {
  expect(await ruleIdsFor({ linter, file })).toContain('import-x/extensions');
});

it.each([
  ['a relative import with .ts', 'node-app/ts-extension.ts'],
  ['a #/ alias import and a package import', 'node-app/alias-import.ts'],
  ['a script reading Node globals', 'node-app/script.js'],
])('passes lint on %s', async (_case, file) => {
  expect(await ruleIdsFor({ linter, file })).toEqual([]);
});
