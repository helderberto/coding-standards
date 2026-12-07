# @helderberto/vite-config

[![npm](https://img.shields.io/npm/v/@helderberto/vite-config)](https://www.npmjs.com/package/@helderberto/vite-config) [![downloads](https://img.shields.io/npm/dm/@helderberto/vite-config)](https://www.npmjs.com/package/@helderberto/vite-config)

Vite preset for a React app: the React plugin and an `@/` alias to `src`.

## Install

```sh
npm install -D @helderberto/vite-config vite
```

## Use

```ts
// vite.config.ts
import { reactApp } from '@helderberto/vite-config/react-app';
import { defineConfig } from 'vite';

export default defineConfig(reactApp({ root: import.meta.dirname }));
```

Match the alias in `tsconfig.json`: `"paths": { "@/*": ["./src/*"] }`.
