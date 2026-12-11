# @helderberto/eslint-config

[![npm](https://img.shields.io/npm/v/@helderberto/eslint-config)](https://www.npmjs.com/package/@helderberto/eslint-config) [![downloads](https://img.shields.io/npm/dm/@helderberto/eslint-config)](https://www.npmjs.com/package/@helderberto/eslint-config)

ESLint 10 flat configs for the `node-app`, `node-bundled-app`, `react-app`, `react-library` and `ts-library` profiles.

Every preset turns on:

- typescript-eslint's strict rules and `curly: all`
- at most two parameters, through `helderberto/max-params`: `this` and inline callbacks don't count
- files under 200 lines
- named exports only, except in config files
- no enums, `export *`, `../` imports, `let` or `.push`; tests may use `let` and `.push`
- `@vitest/eslint-plugin`'s recommended rules in tests, outside `e2e`, `playwright` and `cypress` folders
- no `vi.stubGlobal('fetch')` or `vi.spyOn(globalThis, 'fetch')` in tests: mock HTTP with MSW

Prettier's config comes last, so ESLint reports no formatting.

| Preset                       | Relative imports | Adds                                                                                                                                                                                                                                                                                                                              |
| ---------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node-app`                   | end in `.ts`     | Node globals                                                                                                                                                                                                                                                                                                                      |
| `node-bundled-app`           | no extension     | Node globals                                                                                                                                                                                                                                                                                                                      |
| `react-app`, `react-library` | no extension     | browser globals, `@eslint-react`, `react-hooks` and `jsx-a11y-x` rules; no `renderX` helpers returning JSX outside tests (`helderberto/no-render-helpers`); Testing Library rules, `userEvent.setup()` over `fireEvent` and no `vi.waitFor` in tests; Playwright rules and user-facing locators in `e2e` and `playwright` folders |
| `ts-library`                 | no extension     | browser and Node globals                                                                                                                                                                                                                                                                                                          |

## Install

```sh
npm install -D @helderberto/eslint-config eslint typescript
```

## Use

### `node-app`

```js
// eslint.config.js
import { nodeApp } from '@helderberto/eslint-config/node-app';

export default [{ ignores: ['dist/'] }, ...nodeApp];
```

### `node-bundled-app`

```js
// eslint.config.js
import { nodeBundledApp } from '@helderberto/eslint-config/node-bundled-app';

export default [{ ignores: ['dist/'] }, ...nodeBundledApp];
```

### `react-app`

```js
// eslint.config.js
import { reactApp } from '@helderberto/eslint-config/react-app';

export default [{ ignores: ['dist/'] }, ...reactApp];
```

### `react-library`

```js
// eslint.config.js
import { reactLibrary } from '@helderberto/eslint-config/react-library';

export default [{ ignores: ['dist/'] }, ...reactLibrary];
```

### `ts-library`

```js
// eslint.config.js
import { tsLibrary } from '@helderberto/eslint-config/ts-library';

export default [{ ignores: ['dist/'] }, ...tsLibrary];
```

Name the file `eslint.config.js` when `package.json` sets `"type": "module"`, and `eslint.config.mjs` otherwise. An `eslint.config.ts` needs the `jiti` package.

## Next.js

`eslint-config-next` doesn't install alongside ESLint 10 yet: its `eslint-plugin-react`, `eslint-plugin-import` and `jsx-a11y` plugins don't support it.

Add `@next/eslint-plugin-next` on top of `react-app` instead. Until `jsx-a11y` supports ESLint 10, nothing lints accessibility.

Route files such as `page.tsx`, `layout.tsx` and `route.ts` must default-export. Turn `import-x/no-default-export` off for those files only.
