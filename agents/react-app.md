## React app

- Import across the project through `@/*`, never `../`. Relative imports have no extension.
- Tests use Testing Library. Query by role first (`getByRole`, then `getByLabelText`, then `getByText`); use `getByTestId` only when nothing else fits.
- Prefer `userEvent` over `fireEvent`, with `const user = userEvent.setup()` before `render`.
- Mock HTTP with MSW, not by mocking `fetch`.
