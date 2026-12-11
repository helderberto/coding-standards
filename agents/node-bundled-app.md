## Node app, bundled

- A bundler, such as tsdown, builds the app before Node runs it. Relative imports have no extension.
- Import across the project through `@/*`, never `../`.
- Node globals only: no DOM.
- Every TypeScript file belongs to a `tsconfig.json`, tests and scripts included: the async lint rules read its types. A long-running service also follows `node-service.md`.
