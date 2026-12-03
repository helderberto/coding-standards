## Node app, bundled

- A bundler, such as tsdown, builds the app before Node runs it. Relative imports have no extension.
- Import across the project through `@/*`, never `../`.
- Node globals only: no DOM.
