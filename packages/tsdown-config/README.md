# @helderberto/tsdown-config

[![npm](https://img.shields.io/npm/v/@helderberto/tsdown-config)](https://www.npmjs.com/package/@helderberto/tsdown-config) [![downloads](https://img.shields.io/npm/dm/@helderberto/tsdown-config)](https://www.npmjs.com/package/@helderberto/tsdown-config)

tsdown presets for libraries.

| Preset          | Output                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `react-library` | ESM (`.mjs`) and CommonJS (`.cjs`) with declarations, `'use client'` on every file, React left external |
| `ts-library`    | ESM (`.js`) with declarations                                                                           |

Both build `src/index.ts` and leave peer dependencies external.

## Install

```sh
npm install -D @helderberto/tsdown-config tsdown
```

Needs npm 11 or later: npm 10 crashes installing tsdown.

## Use

```ts
// tsdown.config.ts
import { reactLibrary } from '@helderberto/tsdown-config/react-library';
import { defineConfig } from 'tsdown';

export default defineConfig(reactLibrary);
```

Point `exports` at the output. For `react-library`:

```json
// package.json
{
  "exports": {
    ".": { "import": "./dist/index.mjs", "require": "./dist/index.cjs" }
  },
  "files": ["dist"],
  "scripts": { "build": "tsdown" }
}
```

For `ts-library`, use `tsLibrary` and `"exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } }`. For more entries, such as an optional `./react`, pass `{ ...tsLibrary, entry: { index: 'src/index.ts', react: 'src/react.ts' } }`.

## Moving a published library

Switching an existing library's build to these presets changes what npm ships: new file names, no UMD build, no sourcemaps. Anyone importing a file directly breaks, so release the switch as a major version, on its own.

Compare `npm pack --dry-run` before and after, and keep a UMD build if a `unpkg` or `browser` field points at one.
