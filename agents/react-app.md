## React app

- Import across the project through `@/*`, never `../`. Relative imports have no extension.
- Tests use Testing Library. Query by role first (`getByRole`, then `getByLabelText`, then `getByText`); use `getByTestId` only when nothing else fits.
- Test behavior a user sees and does, not styling. Don't assert class names or CSS (`toHaveClass`, `toHaveStyle`, `className`) unless the style is the behavior and no user-facing query shows it.
- Use `userEvent`, never `fireEvent`, with `const user = userEvent.setup()` before `render`. Lint enforces both.
- Size CSS in `rem`: font sizes, spacing, radii, icon sizes, widths and media-query breakpoints. Keep `px` only where `rem` is wrong: 1px borders, shadow offsets, SVG coordinates and image pixel sizes.
- Write components, not render helpers: `helderberto/no-render-helpers` rejects `renderX` functions and methods that return JSX outside tests. A test wrapper such as `renderWithProviders`, which passes JSX to `render`, is allowed. A library render prop (`renderItem`, `renderOption`) goes inline in JSX; a config object's callback (`renderCell`) is allowed.
- When a component grows too large, split it: lifecycle and state into a custom hook, logic into pure functions, and markup into smaller components.

## End-to-end tests

- Playwright tests what a user sees and does. Locate by role, label or text (`getByRole`, `getByLabel`, `getByText`). Lint rejects a CSS locator that a `getBy*` method could replace, and `getByTitle`. Keep `page.locator()` for what no user sees, such as meta tags in the document head or fields inside a third-party iframe.
- Narrow a locator by chaining and `filter({ hasText })`, not with `nth()`.
- Each test owns its data, storage and cookies, and passes alone and in any order. Shared setup goes in `beforeEach`. Sign in once in a setup project and reuse its storage state.
- Test only what you control. Stub third-party services with `page.route`.
- On CI, record traces `on-first-retry`, never `trace: 'on'`. Install only the browsers you run: `playwright install chromium --with-deps`.
