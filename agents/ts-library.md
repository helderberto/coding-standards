## TypeScript library

- Relative imports have no extension. Never `../`: keep modules flat or import from the package entry.
- Everything public goes through `src/index.ts`. Changing an export is a breaking change.
- The library may run in browsers and in Node. Check a global such as `localStorage` exists before using it.
- Keep runtime dependencies at zero where possible; anything the user must share, such as React, is a peer dependency.
