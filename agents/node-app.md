## Node app

- Node runs the TypeScript itself. Relative imports end in `.ts`, and only erasable syntax is allowed: no enums, namespaces or parameter properties.
- Import across the project through `#/*` (set in `package.json` `imports`), never `../`.
- Every TypeScript file belongs to a `tsconfig.json`, tests and scripts included: the async lint rules read its types. A long-running service also follows `node-service.md`.
