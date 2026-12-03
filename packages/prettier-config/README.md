# @helderberto/prettier-config

[![npm](https://img.shields.io/npm/v/@helderberto/prettier-config)](https://www.npmjs.com/package/@helderberto/prettier-config)

Prettier config: semicolons, single quotes, `printWidth: 100`. Everything else is Prettier's default.

## Install

```sh
npm install -D @helderberto/prettier-config prettier
```

## Use

```json
// package.json
{ "prettier": "@helderberto/prettier-config" }
```

Prettier runs on its own, as `prettier --check .`, not inside ESLint.
