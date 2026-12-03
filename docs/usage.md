# Using the packages

Set up a project in three steps: install the packages for its profile, add the config files, and add the scripts. Every command below uses npm. With pnpm, swap `npm install -D` for `pnpm add -D`.

Each package ships compiled JavaScript and declares the tools it configures as peer dependencies, so the project installs its own `eslint`, `prettier`, `typescript` and `vitest`. Use npm 11 or later, the one Node 24 and 26 ship: npm 10 crashes installing tsdown.

## Every project

```sh
npm install -D @helderberto/prettier-config @helderberto/tsconfig @helderberto/eslint-config \
  @helderberto/vitest-config @helderberto/lefthook-config \
  prettier eslint typescript vitest @vitest/coverage-v8 lefthook @types/node
```

```json
// package.json
{
  "prettier": "@helderberto/prettier-config",
  "scripts": {
    "prepare": "lefthook install",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "lint:staged": "eslint --no-warn-ignored",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "format:staged": "prettier --write --ignore-unknown"
  }
}
```

```yaml
# lefthook.yml
extends:
  - node_modules/@helderberto/lefthook-config/lefthook.yml
```

The hooks format staged files and lint staged TypeScript before each commit. They call the `format:staged` and `lint:staged` scripts through `npm run`, which works whichever package manager installed them. Nothing checks commit messages.

## `node-app`

```json
// tsconfig.json
{ "extends": "@helderberto/tsconfig/node-app", "include": ["src", "*.ts"] }
```

```js
// eslint.config.js
import { nodeApp } from '@helderberto/eslint-config/node-app';

export default [...nodeApp];
```

```ts
// vitest.config.ts
import { nodeApp } from '@helderberto/vitest-config/node-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(nodeApp, defineConfig({}));
```

Node runs the TypeScript itself, so relative imports end in `.ts`. Use `#/*` through `package.json` `imports` for an alias.

## `react-app`

```sh
npm install -D @helderberto/vite-config vite react react-dom @types/react @types/react-dom \
  jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom
```

```json
// tsconfig.json
{
  "extends": "@helderberto/tsconfig/react-app",
  "compilerOptions": { "paths": { "@/*": ["./src/*"] } },
  "include": ["src", "*.ts"]
}
```

```js
// eslint.config.js
import { reactApp } from '@helderberto/eslint-config/react-app';

export default [{ ignores: ['dist/'] }, ...reactApp];
```

```ts
// vite.config.ts
import { reactApp } from '@helderberto/vite-config/react-app';
import { defineConfig } from 'vite';

export default defineConfig(reactApp({ root: import.meta.dirname }));
```

```ts
// vitest.config.ts
import { reactApp } from '@helderberto/vitest-config/react-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(reactApp, defineConfig({}));
```

## `react-library`

```sh
npm install -D @helderberto/tsdown-config tsdown react react-dom @types/react @types/react-dom \
  jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom
```

```json
// tsconfig.json
{ "extends": "@helderberto/tsconfig/react-library", "include": ["src", "*.ts"] }
```

```js
// eslint.config.js
import { reactLibrary } from '@helderberto/eslint-config/react-library';

export default [{ ignores: ['dist/'] }, ...reactLibrary];
```

```ts
// tsdown.config.ts
import { reactLibrary } from '@helderberto/tsdown-config/react-library';
import { defineConfig } from 'tsdown';

export default defineConfig(reactLibrary);
```

```ts
// vitest.config.ts
import { reactLibrary } from '@helderberto/vitest-config/react-library';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(reactLibrary, defineConfig({}));
```

The build writes `dist/index.mjs`, `dist/index.cjs` and their declarations, each starting with `'use client'`. Point `exports` at them:

```json
// package.json
{
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist"],
  "scripts": { "build": "tsdown" }
}
```

## `ts-library`

```sh
npm install -D @helderberto/tsdown-config tsdown
```

```json
// tsconfig.json
{ "extends": "@helderberto/tsconfig/ts-library", "include": ["src", "*.ts"] }
```

```js
// eslint.config.js
import { tsLibrary } from '@helderberto/eslint-config/ts-library';

export default [{ ignores: ['dist/'] }, ...tsLibrary];
```

```ts
// tsdown.config.ts
import { tsLibrary } from '@helderberto/tsdown-config/ts-library';
import { defineConfig } from 'tsdown';

export default defineConfig(tsLibrary);
```

```ts
// vitest.config.ts
import { tsLibrary } from '@helderberto/vitest-config/ts-library';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(tsLibrary, defineConfig({}));
```

The build writes ESM only, `dist/index.js` and `dist/index.d.ts`. Peer dependencies stay external. For more entries, such as an optional `./react`, pass `entry: { index: 'src/index.ts', react: 'src/react.ts' }` to `defineConfig`.

## `AGENTS.md`

Copy [`agents/general.md`](../agents/general.md) and the profile's file ([`node-app`](../agents/node-app.md), [`react-app`](../agents/react-app.md), [`react-library`](../agents/react-library.md), [`ts-library`](../agents/ts-library.md)) into the project's `AGENTS.md`. They hold what the linters can't enforce. Claude Code reads `AGENTS.md` through a `CLAUDE.md` that contains `@AGENTS.md`.

## Releases

```sh
npm install -D @helderberto/release
npm pkg set scripts.release=release
```

The project's `package.json` needs a `repository` URL, for the changelog links.

1. `npm run release -- draft` writes commits since the last release under `## [Unreleased]` in `CHANGELOG.md`: `feat` under Added, `fix` under Fixed, anything that isn't a Conventional Commit under Changed.
2. Edit the entries by hand and commit.
3. `npm run release -- cut` picks the next version from the entries, moves them under it, bumps `package.json`, commits and tags.
4. `npm run release -- publish` publishes what isn't on npm yet.

Every command takes `--dry-run`. In a monorepo, `--package <name>` limits a command to one package. This repo's [`release.yml`](../.github/workflows/release.yml) runs steps 3 and 4 in CI and adds a GitHub release.
