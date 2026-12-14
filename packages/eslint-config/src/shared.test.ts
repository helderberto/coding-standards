import { describe, expect, it } from 'vitest';

import { nodeApp } from './node-app.ts';
import { reactApp } from './react-app.ts';
import { reactLibrary } from './react-library.ts';
import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';

const PRESETS = [
  ['node-app', nodeApp],
  ['react-app', reactApp],
  ['react-library', reactLibrary],
] as const;

describe.each(PRESETS)('%s preset', (_name, preset) => {
  const linter = createLinter(preset);

  it.each([
    ['an if without braces', 'shared/inline-if.ts', 'curly'],
    ['an else after a return', 'shared/else-after-return.ts', 'no-else-return'],
    ['an if alone in an else block', 'shared/lonely-if.ts', 'no-lonely-if'],
    ['an enum', 'shared/enum.ts', 'no-restricted-syntax'],
    ['a re-export of everything', 'shared/export-all.ts', 'no-restricted-syntax'],
    ['an import reaching up a folder', 'shared/parent-import.ts', 'no-restricted-syntax'],
    ['a let', 'shared/let.ts', 'no-restricted-syntax'],
    ['a push', 'shared/push.ts', 'no-restricted-syntax'],
    ['a let never reassigned', 'shared/let.ts', 'prefer-const'],
    ['a default export', 'shared/default-export.ts', 'import-x/no-default-export'],
    ['an any', 'shared/explicit-any.ts', '@typescript-eslint/no-explicit-any'],
    [
      'a type alias for an object shape',
      'shared/type-alias.ts',
      '@typescript-eslint/consistent-type-definitions',
    ],
    ['an import cycle', 'shared/cycle-a.ts', 'import-x/no-cycle'],
    ['a file over 200 lines', 'shared/long-file.ts', 'max-lines'],
    ['a function taking three parameters', 'shared/many-params.ts', 'helderberto/max-params'],
    ['an arrow taking three parameters', 'shared/many-params-arrow.ts', 'helderberto/max-params'],
    ['a method taking three parameters', 'shared/many-params-method.ts', 'helderberto/max-params'],
    ['a focused test', 'shared/focused.test.ts', 'vitest/no-focused-tests'],
    ['an eval', 'shared/eval.ts', 'no-eval'],
    ['a new Function', 'shared/new-function.ts', 'no-new-func'],
    ['a rethrow that drops the caught error', 'shared/lost-cause.ts', 'preserve-caught-error'],
    ['a test stubbing fetch', 'shared/stub-fetch.test.ts', 'no-restricted-syntax'],
    ['a test spying on fetch', 'shared/spy-fetch.test.ts', 'no-restricted-syntax'],
  ])('fails lint on %s', async (_case, file, ruleId) => {
    expect(await ruleIdsFor({ linter, file })).toContain(ruleId);
  });

  it.each([
    ['clean code', 'shared/clean.ts'],
    ['a rethrow keeping the caught error as cause', 'shared/kept-cause.ts'],
    ['a callback, a `this` parameter and an options object', 'shared/library-callback.ts'],
    ['a default export in a config file', 'shared/tool.config.ts'],
    ['a let and a push in a test', 'shared/accumulate.test.ts'],
    ['a test stubbing another global', 'shared/stub-global.test.ts'],
    ['a test asserting types', 'shared/type-assertion.test.ts'],
    ['a Playwright spec', 'shared/e2e/flow.spec.ts'],
  ])('passes lint on %s', async (_case, file) => {
    expect(await ruleIdsFor({ linter, file })).toEqual([]);
  });
});
