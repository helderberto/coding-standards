# @helderberto/lefthook-config

[![npm](https://img.shields.io/npm/v/@helderberto/lefthook-config)](https://www.npmjs.com/package/@helderberto/lefthook-config)

Pre-commit hooks for npm and pnpm projects: Prettier formats staged files, and ESLint lints staged TypeScript. Nothing checks commit messages.

## Install

```sh
npm install -D @helderberto/lefthook-config lefthook
```

## Use

```yaml
# lefthook.yml
extends:
  - node_modules/@helderberto/lefthook-config/lefthook.yml
```

The hooks call these scripts through `npm run`, which works whichever package manager installed them:

```json
// package.json
{
  "scripts": {
    "prepare": "lefthook install",
    "format:staged": "prettier --write --ignore-unknown",
    "lint:staged": "eslint --no-warn-ignored"
  }
}
```
