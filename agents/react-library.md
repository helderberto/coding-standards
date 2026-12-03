## React library

- Relative imports have no extension. Never `../`: keep modules flat or import from the package entry.
- Everything public goes through `src/index.ts`. Changing an export is a breaking change.
- React is a peer dependency, never bundled. The build adds `'use client'`.
- CI tests against every React version the peer range allows.
- Tests use Testing Library. Query by role first; use `getByTestId` only when nothing else fits.
