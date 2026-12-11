## React library

- Relative imports have no extension. Never `../`: keep modules flat or import from the package entry.
- Everything public goes through `src/index.ts`. Changing an export is a breaking change.
- React is a peer dependency, never bundled. The build adds `'use client'`.
- CI tests against every React version the peer range allows.
- Tests use Testing Library. Query by role first; use `getByTestId` only when nothing else fits.
- Use `userEvent`, never `fireEvent`, with `const user = userEvent.setup()` before `render`. Lint enforces both.
- Test behavior a user sees and does, not styling. Don't assert class names or CSS (`toHaveClass`, `toHaveStyle`, `className`) unless the style is the behavior and no user-facing query shows it.
- Size CSS in `rem`: font sizes, spacing, radii, icon sizes, widths and media-query breakpoints. Keep `px` only where `rem` is wrong: 1px borders, shadow offsets, SVG coordinates and image pixel sizes.
- Write components, not render helpers: `helderberto/no-render-helpers` rejects `renderX` functions and methods that return JSX outside tests. A test wrapper such as `renderWithProviders`, which passes JSX to `render`, is allowed. A library render prop (`renderItem`, `renderOption`) goes inline in JSX; a config object's callback (`renderCell`) is allowed.
- When a component grows too large, split it: lifecycle and state into a custom hook, logic into pure functions, and markup into smaller components.
