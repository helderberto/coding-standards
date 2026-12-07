# @helderberto/vitest-config

[![npm](https://img.shields.io/npm/v/@helderberto/vitest-config)](https://www.npmjs.com/package/@helderberto/vitest-config) [![downloads](https://img.shields.io/npm/dm/@helderberto/vitest-config)](https://www.npmjs.com/package/@helderberto/vitest-config)

Vitest presets for the `node-app`, `node-bundled-app`, `react-app`, `react-library` and `ts-library` profiles.

Every preset turns globals on, resets mocks, env and globals between tests, and measures coverage with v8.

`node-app`, `node-bundled-app` and `ts-library` run in Node. `react-app` and `react-library` run in jsdom, with:

- jest-dom matchers
- Testing Library cleanup after each test
- `ResizeObserver`, `scrollIntoView` and `<dialog>` filled in where jsdom lacks them

## Install

```sh
npm install -D @helderberto/vitest-config vitest @vitest/coverage-v8
```

React presets also need:

```sh
npm install -D jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom
```

## Use

### `node-app`

```ts
// vitest.config.ts
import { nodeApp } from '@helderberto/vitest-config/node-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(nodeApp, defineConfig({}));
```

### `node-bundled-app`

```ts
// vitest.config.ts
import { nodeBundledApp } from '@helderberto/vitest-config/node-bundled-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(nodeBundledApp, defineConfig({}));
```

### `react-app`

```ts
// vitest.config.ts
import { reactApp } from '@helderberto/vitest-config/react-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(reactApp, defineConfig({}));
```

### `react-library`

```ts
// vitest.config.ts
import { reactLibrary } from '@helderberto/vitest-config/react-library';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(reactLibrary, defineConfig({}));
```

### `ts-library`

```ts
// vitest.config.ts
import { tsLibrary } from '@helderberto/vitest-config/ts-library';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(tsLibrary, defineConfig({}));
```

Project settings, such as coverage thresholds, go in the second `defineConfig`. Without `"type": "module"` in `package.json`, name the file `vitest.config.mts`.
