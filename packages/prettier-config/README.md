# @helderberto/prettier-config

[![npm](https://img.shields.io/npm/v/@helderberto/prettier-config)](https://www.npmjs.com/package/@helderberto/prettier-config) [![downloads](https://img.shields.io/npm/dm/@helderberto/prettier-config)](https://www.npmjs.com/package/@helderberto/prettier-config)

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

## Published Markdown

Prettier rewraps code blocks in Markdown to `printWidth`. For Markdown that is published content, such as blog posts, list its folder in `.prettierignore`, so code samples keep the width they were written at:

```
# .prettierignore
posts/
```

Docs such as READMEs and ADRs gain from formatting, so leave them in.
