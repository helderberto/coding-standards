# Testing Library rules lint React tests

The React presets add `eslint-plugin-testing-library`'s `flat/react` rules to test files. They catch `container` and DOM node access, missing `screen`, and unawaited async queries, which agents often get wrong. Query priority, role first and test IDs last, stays in `AGENTS.md`: banning `getByTestId` outright would be too strict.

Other rules were weighed and left out. `jsx-a11y` doesn't support ESLint 10, so npm would refuse to install it. `no-floating-promises` needs type-aware linting in every preset. Banning `as` and kebab-case filenames were judged too strict. `ban-ts-comment` already comes with typescript-eslint's strict rules.
