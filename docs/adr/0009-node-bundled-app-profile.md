# A fifth profile, `node-bundled-app`, for Node apps a bundler builds

`node-app` assumes Node runs the TypeScript itself, so relative imports end in `.ts` and use `#/*`. A Node app that a bundler, such as tsdown, builds before Node runs it, such as corpore's API, imports without extensions and through `@/*`. `tsconfig`, `eslint-config` and `vitest-config` get a `node-bundled-app` preset: `bundler` resolution, Node types and no DOM, tests in Node. It needs no `tsdown-config` preset, since an app's build is its own.
