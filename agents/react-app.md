## React app

- Import across the project through `@/*`, never `../`. Relative imports have no extension.
- Tests use Testing Library. Query by role first (`getByRole`, then `getByLabelText`, then `getByText`); use `getByTestId` only when nothing else fits.
- Test behavior a user sees and does, not styling. Don't assert class names or CSS (`toHaveClass`, `toHaveStyle`, `className`) unless the style is the behavior and no user-facing query shows it.
- Use `userEvent`, never `fireEvent`. Lint enforces both. Render through the project's own helper, which wraps the providers and returns `user` from `userEvent.setup()`, so a test reads `const { user } = renderWithProviders(<Form />)`. Call `userEvent.setup()` in a test only to pass options, such as fake timers.
- Size CSS in `rem`: font sizes, spacing, radii, icon sizes, widths and media-query breakpoints. Keep `px` only where `rem` is wrong: 1px borders, shadow offsets, SVG coordinates and image pixel sizes.
- Type props with a named interface: `helderberto/props-interface` rejects an inline object type on a component's props in `.tsx` files.

  ```tsx
  // Avoid
  export function List({ filter }: Readonly<{ filter?: Filter }>) {}

  // Prefer
  interface ListProps {
    filter?: Filter;
  }

  export function List({ filter }: Readonly<ListProps>) {}
  ```

- Write components, not render helpers: `helderberto/no-render-helpers` rejects `renderX` functions and methods that return JSX outside tests. A test wrapper such as `renderWithProviders`, which passes JSX to `render`, is allowed. A library render prop (`renderItem`, `renderOption`) goes inline in JSX; a config object's callback (`renderCell`) is allowed.
- When a component grows too large, split it: lifecycle and state into a custom hook, logic into pure functions, and markup into smaller components.

## State and effects

- Derive what you can during render. Don't copy props or other state into `useState`, and don't sync state with an effect. Reset a component's state by changing its `key`.

  ```tsx
  // Avoid
  const [fullName, setFullName] = useState('');
  useEffect(() => setFullName(`${first} ${last}`), [first, last]);

  // Prefer
  const fullName = `${first} ${last}`;
  ```

- Use an effect only to sync with something outside React: a subscription, a timer, a DOM API. Clean it up in its return.
- Server data lives in the data library (TanStack Query, the router's loader), never in `useState` filled by an effect. Shape it with the query's `select`, and don't copy it into local state.
- Don't memoize by default. The React Compiler memoizes for you; add `useMemo` or `useCallback` only for a slowdown you measured.
- A context value or a default prop must keep its identity between renders: lint rejects `value={{ ... }}` and `= []` or `= {}` defaults. Hoist a constant, or build the value with `useMemo`.

## Security

- Give every `<button>` a `type`; inside a form it defaults to submit. A `target="_blank"` link takes `rel="noreferrer"`. Lint enforces both.
- Render HTML from outside the app only through a sanitizer such as DOMPurify. `dangerouslySetInnerHTML` gets a comment naming where the HTML comes from.
- Everything the bundler inlines is public: an env var with the client prefix (`VITE_`, `NEXT_PUBLIC_`) never holds a secret.

## Performance and accessibility

- Keep Core Web Vitals in the good range: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.
- Give images a `width` and `height`. Lazy-load what sits below the fold, never the largest image on first view. Split routes with `lazy`.
- Move focus on purpose: to the new page's heading after navigation, into a dialog when it opens and back to its trigger when it closes.
- Interactive targets are at least 24 by 24 CSS pixels (WCAG 2.2). Never show meaning by color alone.

## End-to-end tests

- Playwright tests what a user sees and does. Locate by role, label or text (`getByRole`, `getByLabel`, `getByText`). Lint rejects a CSS locator that a `getBy*` method could replace, and `getByTitle`. Keep `page.locator()` for what no user sees, such as meta tags in the document head or fields inside a third-party iframe.
- Narrow a locator by chaining and `filter({ hasText })`, not with `nth()`.
- Each test owns its data, storage and cookies, and passes alone and in any order. Shared setup goes in `beforeEach`. Sign in once in a setup project and reuse its storage state.
- Test only what you control. Stub third-party services with `page.route`.
- On CI, record traces `on-first-retry`, never `trace: 'on'`. Install only the browsers you run: `playwright install chromium --with-deps`.
