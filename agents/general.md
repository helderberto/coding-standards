## Conventions

ESLint and Prettier enforce most of the style: braces, two parameters at most, files under 200 lines, no `any`, no enums, named exports. Fix what they report; never disable a rule.

- Write a failing test first, then the code. A bug fix starts with a test that reproduces it.
- Write the least code that solves the problem. No abstractions for one use, no options nobody asked for.
- Change only what the task needs. Match the existing style.
- No comments, except a short one for a non-obvious why.
- Use `unknown` and narrow it. Use `as const` objects instead of magic strings, and derive their union with `(typeof X)[keyof typeof X]`.
- Don't mutate shared data. Build new arrays and objects with spread, `map` and `toSorted`.
- Run every tool through a `package.json` script, never `npx`. Dependencies use exact versions.
- Write commit messages as Conventional Commits (`feat:`, `fix:`, `chore:`). Nothing blocks a commit over its message, but `release draft` reads them to fill the changelog.
- Before saying work is done, run `typecheck`, `lint`, `format:check` and `test`.

## Tests

- Test real behavior, not mocks. Use `vi.spyOn` for most mocking and `vi.mock` only for third-party modules.
- Vitest globals are on: `describe`, `it`, `expect` and `vi` need no import.
- Never raise a timeout to fix a slow or flaky test. Find the slow step.
- Keep test output free of warnings.
- Assert against the exported constant the code renders, not a copy of its text. Write a literal only when the value itself is the behavior under test, like a URL or a date format.
