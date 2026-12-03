# A fourth profile, `ts-library`, for TypeScript libraries without React

Plain TypeScript libraries such as maximus fit none of ADR 0002's three profiles: `react-library` adds `'use client'`, jsdom and React rules they don't need. `tsconfig`, `eslint-config`, `vitest-config` and `tsdown-config` get a `ts-library` preset, named for what it is rather than a bare `library`. It types both DOM and Node, since such libraries run in both, runs tests in Node like `node-app`, and builds ESM only, unlike `react-library`'s ESM and CommonJS, because Node 22 and later can `require()` ESM.
