## React library

- Relative imports have no extension. Never `../`: keep modules flat or import from the package entry.
- Everything public goes through `src/index.ts`. Changing an export is a breaking change.
- React is a peer dependency, never bundled. The build adds `'use client'`.
- CI tests against every React version the peer range allows.
- Tests use Testing Library. Query by role first; use `getByTestId` only when nothing else fits.
- Use `userEvent`, never `fireEvent`, with `const user = userEvent.setup()` before `render`. Lint enforces both.
- Test behavior a user sees and does, not styling. Don't assert class names or CSS (`toHaveClass`, `toHaveStyle`, `className`) unless the style is the behavior and no user-facing query shows it.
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
