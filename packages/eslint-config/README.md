# @helderberto/eslint-config

[![npm](https://img.shields.io/npm/v/@helderberto/eslint-config)](https://www.npmjs.com/package/@helderberto/eslint-config)

ESLint 10 flat configs for the `node-app`, `react-app`, `react-library` and `ts-library` profiles.

Every preset turns on:

- typescript-eslint's strict rules and `curly: all`
- at most two parameters, through `helderberto/max-params`: `this` and inline callbacks don't count
- files under 200 lines
- named exports only, except in config files
- no enums, `export *`, `../` imports, `let` or `.push`; tests may use `let` and `.push`

Prettier's config comes last, so ESLint reports no formatting.

| Preset                       | Relative imports | Adds                                                     |
| ---------------------------- | ---------------- | -------------------------------------------------------- |
| `node-app`                   | end in `.ts`     | Node globals                                             |
| `react-app`, `react-library` | no extension     | browser globals, `@eslint-react` and `react-hooks` rules |
| `ts-library`                 | no extension     | browser and Node globals                                 |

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

Write the config as `eslint.config.js`: an `eslint.config.ts` needs the `jiti` package.
