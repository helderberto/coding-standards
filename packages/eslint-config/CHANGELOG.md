# Changelog

All notable changes to @helderberto/eslint-config are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.1] - 2026-12-14

### Fixed

- `vitest/expect-expect` counts `expectTypeOf` and `assertType` as assertions, so a type test no longer fails lint. Before, a project had to override the rule itself.

## [0.8.0] - 2026-12-11

### Added

- `react-app` and `react-library` require a named props type in `.tsx` files (`helderberto/props-interface`): a component's props declare an interface, such as `ListProps`, instead of an inline object type like `Readonly<{ filter?: Filter }>`.

## [0.7.0] - 2026-12-11

### Added

- Every preset rejects `eval`, implied `eval` and `new Function`.
- `node-app` and `node-bundled-app` check promises with type information: `@typescript-eslint/no-floating-promises`, `no-misused-promises`, `await-thenable`, `only-throw-error` and `return-await` (`in-try-catch`). Every TypeScript file but config files must belong to a `tsconfig.json`.
- `react-app` and `react-library` add `@eslint-react/dom-no-missing-button-type`, `dom-no-unsafe-target-blank`, `no-unstable-context-value` and `no-unstable-default-props`.

## [0.6.1] - 2026-12-11

### Fixed

- `react-app` and `react-library` drop `playwright/no-raw-locators`, which failed legitimate `page.locator()` checks of meta tags, JSON-LD and third-party iframes. `playwright/prefer-native-locators` still rejects a CSS locator that a `getBy*` method could replace.

## [0.6.0] - 2026-12-11

### Added

- Every preset rejects `vi.stubGlobal('fetch')` and `vi.spyOn(globalThis, 'fetch')` in tests. Mock HTTP with MSW.
- `react-app` and `react-library` require `userEvent` over `fireEvent`, set up with `userEvent.setup()` (`testing-library/prefer-user-event`, `prefer-user-event-setup`).
- `react-app` and `react-library` reject CSS and XPath locators and `getByTitle` in Playwright specs (`playwright/no-raw-locators`, `prefer-native-locators`, `no-get-by-title`).

### Fixed

- `helderberto/no-render-helpers` reports a `renderX` function only when it returns JSX. Wrappers that pass JSX to a renderer, like `renderWithProviders`, and non-JSX renderers, like `renderPng`, pass.

## [0.5.0] - 2026-12-10

### Added

- `react-app` and `react-library` add `helderberto/no-render-helpers`: no function, method or class field named `renderX` outside tests. Extract a component; pass a library render prop inline.

## [0.4.0] - 2026-12-07

### Added

- Every preset lints tests with `@vitest/eslint-plugin`'s recommended rules.
- `react-app` and `react-library` add `jsx-a11y-x` rules, Playwright rules in `e2e` and `playwright` folders, and ban `vi.waitFor` in tests. A project that adds these plugins itself must drop them.

## [0.3.1] - 2026-12-07

### Fixed

- Testing Library rules skip `e2e`, `playwright` and `cypress` folders, whose specs query through `page` or `cy`.

## [0.3.0] - 2026-12-07

### Added

- `react-app` and `react-library` lint test files with `eslint-plugin-testing-library`'s React rules. A project that adds the plugin itself must drop it.

## [0.2.0] - 2026-12-03

### Added

- `node-bundled-app` preset, for Node apps a bundler builds.

## [0.1.1] - 2026-12-03

### Fixed

- The README documents install, presets and setup, with an npm version badge.
- The README covers `.mjs` config files and Next.js projects.

## [0.1.0] - 2026-12-03

### Added

- `node-app`, `react-app` and `react-library` presets for ESLint 10 flat config.
- `helderberto/max-params` rule: two parameters at most, not counting `this` or inline callbacks.
- `ts-library` preset: no extensions on relative imports, browser and Node globals.

[unreleased]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.8.1...HEAD
[0.8.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.8.0...@helderberto/eslint-config@0.8.1
[0.8.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.7.0...@helderberto/eslint-config@0.8.0
[0.7.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.6.1...@helderberto/eslint-config@0.7.0
[0.6.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.6.0...@helderberto/eslint-config@0.6.1
[0.6.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.5.0...@helderberto/eslint-config@0.6.0
[0.5.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.4.0...@helderberto/eslint-config@0.5.0
[0.4.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.3.1...@helderberto/eslint-config@0.4.0
[0.3.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.3.0...@helderberto/eslint-config@0.3.1
[0.3.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.2.0...@helderberto/eslint-config@0.3.0
[0.2.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.1.1...@helderberto/eslint-config@0.2.0
[0.1.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/eslint-config@0.1.0...@helderberto/eslint-config@0.1.1
[0.1.0]: https://github.com/helderberto/coding-standards/releases/tag/%40helderberto%2Feslint-config%400.1.0
