# Changelog

All notable changes to @helderberto/vitest-config are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-03

### Added

- `node-bundled-app` preset, for Node apps a bundler builds.

## [0.1.2] - 2026-12-03

### Fixed

- The README covers `vitest.config.mts` for packages without `"type": "module"`.

## [0.1.1] - 2026-12-03

### Fixed

- React presets no longer crash a test file that opts into `@vitest-environment node`.

## [0.1.0] - 2026-12-03

### Added

- `node-app`, `react-app` and `react-library` presets: globals, mock and env resets, v8 coverage.
- React presets run in jsdom with Testing Library cleanup, jest-dom matchers and missing browser APIs filled in.
- `ts-library` preset, running in Node.

[unreleased]: https://github.com/helderberto/coding-standards/compare/@helderberto/vitest-config@0.2.0...HEAD
[0.2.0]: https://github.com/helderberto/coding-standards/compare/@helderberto/vitest-config@0.1.2...@helderberto/vitest-config@0.2.0
[0.1.2]: https://github.com/helderberto/coding-standards/compare/@helderberto/vitest-config@0.1.1...@helderberto/vitest-config@0.1.2
[0.1.1]: https://github.com/helderberto/coding-standards/compare/@helderberto/vitest-config@0.1.0...@helderberto/vitest-config@0.1.1
[0.1.0]: https://github.com/helderberto/coding-standards/releases/tag/%40helderberto%2Fvitest-config%400.1.0
