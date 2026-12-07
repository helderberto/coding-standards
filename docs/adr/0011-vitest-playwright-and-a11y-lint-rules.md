# Vitest, Playwright and a11y rules move into the presets

corpore added these rules itself. They fit every project of a profile, so they move into `eslint-config` and projects drop their copies.

- Every preset lints test files with `@vitest/eslint-plugin`'s recommended rules.
- The React presets add `eslint-plugin-jsx-a11y-x`'s recommended rules, Playwright's recommended rules in `e2e` and `playwright` folders, and ban `vi.waitFor` in tests: Testing Library's `waitFor` waits up to 4s, `vi.waitFor` only 1s.

This reverses ADR 0010's call to leave a11y out. `jsx-a11y` still doesn't support ESLint 10, but its fork `jsx-a11y-x` does, and corpore has run it without trouble.
