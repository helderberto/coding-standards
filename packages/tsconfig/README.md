# @helderberto/tsconfig

[![npm](https://img.shields.io/npm/v/@helderberto/tsconfig)](https://www.npmjs.com/package/@helderberto/tsconfig) [![downloads](https://img.shields.io/npm/dm/@helderberto/tsconfig)](https://www.npmjs.com/package/@helderberto/tsconfig)

TypeScript presets for the `node-app`, `node-bundled-app`, `react-app`, `react-library` and `ts-library` profiles.

Every preset sets `strict`, `noUncheckedIndexedAccess` and `verbatimModuleSyntax`, and loads Node and Vitest globals types.

| Preset             | Resolution | Adds                                                                                       |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------ |
| `node-app`         | `nodenext` | `erasableSyntaxOnly`; relative imports end in `.ts`, since Node runs the TypeScript itself |
| `node-bundled-app` | `bundler`  | Node types, no DOM; relative imports have no extension, since a bundler builds the app     |
| `react-app`        | `bundler`  | JSX, DOM types, jest-dom matchers                                                          |
| `react-library`    | `bundler`  | JSX, DOM types, jest-dom matchers, declarations                                            |
| `ts-library`       | `bundler`  | DOM types, declarations                                                                    |

## Install

```sh
npm install -D @helderberto/tsconfig typescript @types/node vitest
```

React presets also need `@types/react` and `@testing-library/jest-dom`.

## Use

```json
// tsconfig.json
{ "extends": "@helderberto/tsconfig/node-app", "include": ["src", "*.ts"] }
```

Swap `node-app` for the project's profile. An alias goes in the project's own `compilerOptions.paths`, such as `{ "@/*": ["./src/*"] }`.
