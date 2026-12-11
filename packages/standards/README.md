# @helderberto/standards

Start a project from a profile, then keep its shared files in step with [coding-standards](https://github.com/helderberto/coding-standards).

## Create

```sh
pnpm dlx @helderberto/standards create <profile> <name>
```

| Profile         | For                                              |
| --------------- | ------------------------------------------------ |
| `node-app`      | a Node API that runs TypeScript itself           |
| `ts-library`    | a TypeScript library, built with tsdown          |
| `react-library` | a React component or hook library                |
| `react-app`     | a React app built with Vite                      |
| `go`            | a Go CLI or service; `<name>` is the module path |

Not sure which? `pnpm dlx @helderberto/standards profiles` prints what each one is for, when to pick it, what it's not for, and its stack. They're declared in [`src/profiles.ts`](./src/profiles.ts).

`create` writes the folder `<name>` (its last segment), with the presets wired, a passing test, CI, and an `AGENTS.md` built from the profile's rules. It prints the next commands to run.

## Sync and check

The files below can't extend a shared config, so `sync` writes them and `check` fails when one differs. Edit them in [`files/`](./files/), not in a project.

- `.editorconfig`
- `.gitattributes`
- `.npmrc`, in Node projects

```sh
npm pkg set scripts.standards=standards
npm run standards -- sync    # write the files
npm run standards -- check   # exit 1 when one differs
```

Templates and shared files keep a leading `_` instead of `.`, because npm drops `.npmrc` and renames `.gitignore` when it packs.
