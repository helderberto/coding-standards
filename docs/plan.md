# Plan

## Settled

| Topic         | Decision                                                                                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier      | single quotes, semicolons, `printWidth: 100`                                                                                                                                                   |
| ESLint        | `curly: all`, `@typescript-eslint/max-params` 2, `max-lines` 200, no `any`, no enums, named exports only, no `export *`, `prefer-const`, `no-else-return`, `no-lonely-if`, `import-x/no-cycle` |
| TypeScript    | `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`; `node-app` adds `nodenext` and `erasableSyntaxOnly`                                                                              |
| Alias         | `@/*`; `#/*` for Node apps that run TypeScript natively                                                                                                                                        |
| Tests         | Vitest with globals and automatic mock, env and global resets; jsdom for React; v8 coverage                                                                                                    |
| Hooks         | lefthook; Conventional Commits asked for in `AGENTS.md`, not enforced by a hook                                                                                                                |
| Library build | tsdown: ESM, CommonJS, declarations, `'use client'`, React external                                                                                                                            |
| Releases      | `@helderberto/release`: draft from commits, edit, cut per Keep a Changelog and SemVer                                                                                                          |
| Dependencies  | exact versions (`save-prefix=""` in `.npmrc` for npm, `savePrefix: ''` in `pnpm-workspace.yaml` for pnpm, which ignores `.npmrc`), pnpm catalog                                                |
| Scripts       | TypeScript run by Node, tested with Vitest, in `scripts/<tool>/`; shell only for one-line `package.json` scripts and CI steps                                                                  |
| Commands      | every tool through a `package.json` script, run with `pnpm <script>`, never `npx`                                                                                                              |
| Node          | `.tool-versions` for asdf; CI reads the same file; npm is the one bundled with that Node                                                                                                       |

## Build order

Each step is test-first, and each package has tests beside its code.

1. Workspace root: pnpm workspace and catalog, `.tool-versions`, `.npmrc`, lefthook, `.editorconfig`. The repo lints itself with its own packages.
2. `prettier-config`: a test formats a sample file.
3. `tsconfig`: tests run `tsc` on fixtures that must pass or fail per profile.
4. `eslint-config`: a table of fixture files and the rule each must trigger, each fixture a file that must or must not trigger it.
5. `vitest-config`, then `vite-config` and `tsdown-config`.
6. `lefthook-config`.
7. `release`: start from sandwright's `scripts/release/`, add `draft` and many packages, then release this repo with it.
   - Publish through npm trusted publishing (OIDC), with no `NPM_TOKEN`. Each new package: publish once by hand (`npm publish --access public`, with 2FA), then add `helderberto/coding-standards` and `release.yml` as its trusted publisher on npmjs.com.
   - Every package sets `"publishConfig": { "access": "public" }`.
8. CI for this repo only, kept cheap: one job, actions pinned to a SHA, Node from `.tool-versions`, `contents: read`, typecheck, lint, format check, test. `release.yml` cuts, tags, publishes through trusted publishing and creates GitHub releases. Projects keep their own CI.
9. `AGENTS.md` sections: general, `node-app`, `node-bundled-app`, `react-app`, `react-library`, `ts-library`.

Packages ship compiled JavaScript: Node won't strip types inside `node_modules`.

## Moving projects over

One project at a time, each in its own pull request:

1. sandwright (`node-app`): smallest, already closest to the standard.
2. use-clipboard-api, then use-is-mounted-ref (`react-library`): tsup or Vite library mode to tsdown, semantic-release to `release`, husky to lefthook.
3. maximus (`ts-library`): Vite library mode to tsdown, husky to lefthook.
4. helderberto.com (`react-app`, keeps its Next.js rules): fix its lint-staged `prettier --write .`.
5. A full-stack app (`node-app` API, `react-app` web, keeping its own boundaries, formatjs, TanStack and Tailwind rules): `semi: false` to `true`, and its local `max-params` rule to the shared one, keeping its existing suppressions.

## To check before building

- That `@helderberto` is your npm scope: your npm username, or an npm organization you own (`npm whoami`).
- Why use-clipboard-api's AGENTS.md blocks tsdown.
- That the shared `max-params` rule matches the existing local one: `this` doesn't count, inline callbacks are exempt.
- typescript-eslint needs the TypeScript 6 API under the name `typescript`, while `tsc` runs TypeScript 7. sandwright aliases both; the ESLint package must allow for it.
