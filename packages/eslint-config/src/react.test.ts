import { describe, expect, it } from 'vitest';

import { reactApp } from './react-app.ts';
import { reactLibrary } from './react-library.ts';
import { createLinter, ruleIdsFor } from './testing/lint-fixture.ts';

describe.each([
  ['react-app', reactApp],
  ['react-library', reactLibrary],
] as const)('%s preset', (_name, preset) => {
  const linter = createLinter(preset);

  it.each([
    ['a relative import with an extension', 'react/with-extension.ts', 'import-x/extensions'],
    ['a hook called conditionally', 'react/conditional-hook.tsx', 'react-hooks/rules-of-hooks'],
    ['a list item without a key', 'react/missing-key.tsx', '@eslint-react/no-missing-key'],
    [
      'a test querying the DOM through container',
      'react/container-query.test.tsx',
      'testing-library/no-container',
    ],
    ['a Playwright spec sleeping', 'react/e2e/sleep.spec.ts', 'playwright/no-wait-for-timeout'],
    ['an image without alt text', 'react/image.tsx', 'jsx-a11y-x/alt-text'],
    ['a test waiting through vi.waitFor', 'react/vi-wait-for.test.tsx', 'no-restricted-properties'],
    [
      'a test clicking through fireEvent',
      'react/fire-event.test.tsx',
      'testing-library/prefer-user-event',
    ],
    [
      'a test calling userEvent without setup',
      'react/user-event-direct.test.tsx',
      'testing-library/prefer-user-event-setup',
    ],
    [
      'a Playwright spec locating by role attribute',
      'react/e2e/role-attribute.spec.ts',
      'playwright/prefer-native-locators',
    ],
    [
      'a Playwright spec locating by title',
      'react/e2e/title.spec.ts',
      'playwright/no-get-by-title',
    ],
    [
      'a button without a type',
      'react/untyped-button.tsx',
      '@eslint-react/dom-no-missing-button-type',
    ],
    [
      'a new tab link without rel',
      'react/blank-target.tsx',
      '@eslint-react/dom-no-unsafe-target-blank',
    ],
    [
      'a context value built on each render',
      'react/inline-context.tsx',
      '@eslint-react/no-unstable-context-value',
    ],
    [
      'a default prop built on each render',
      'react/default-array.tsx',
      '@eslint-react/no-unstable-default-props',
    ],
    [
      'a component with a render helper',
      'react/render-helper.tsx',
      'helderberto/no-render-helpers',
    ],
    [
      'a component typing its props inline',
      'react/inline-props.tsx',
      'helderberto/props-interface',
    ],
  ])('fails lint on %s', async (_case, file, ruleId) => {
    expect(await ruleIdsFor({ linter, file })).toContain(ruleId);
  });

  it('reports a broken hook once, under react-hooks', async () => {
    expect(await ruleIdsFor({ linter, file: 'react/conditional-hook.tsx' })).toEqual([
      'react-hooks/rules-of-hooks',
    ]);
  });

  it.each([
    ['a component importing without an extension', 'react/counter.tsx'],
    ['a stylesheet import with its extension', 'react/styled.ts'],
    ['a test querying by role through screen', 'react/role-query.test.tsx'],
    ['stable default props and context values, typed buttons and safe links', 'react/stable.tsx'],
    ['a test clicking through userEvent.setup', 'react/user-event-setup.test.tsx'],
    ['a Playwright spec querying through page', 'react/e2e/home.spec.ts'],
    ['a Playwright spec reading the document head', 'react/e2e/head.spec.ts'],
    ['a library render prop passed inline', 'react/inline-render-prop.tsx'],
    ['a test with a render helper', 'react/render-helper.test.tsx'],
  ])('passes lint on %s', async (_case, file) => {
    expect(await ruleIdsFor({ linter, file })).toEqual([]);
  });
});
