## React app

- Import across the project through `@/*`, never `../`. Relative imports have no extension.
- Tests use Testing Library. Query by role first (`getByRole`, then `getByLabelText`, then `getByText`); use `getByTestId` only when nothing else fits.
- Prefer `userEvent` over `fireEvent`, with `const user = userEvent.setup()` before `render`.
- Mock HTTP with MSW, not by mocking `fetch`.
- Size CSS in `rem`: font sizes, spacing, radii, icon sizes, widths and media-query breakpoints. Keep `px` only where `rem` is wrong: 1px borders, shadow offsets, SVG coordinates and image pixel sizes.
