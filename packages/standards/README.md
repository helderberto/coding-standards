# @helderberto/standards

[![npm](https://img.shields.io/npm/v/@helderberto/standards)](https://www.npmjs.com/package/@helderberto/standards) [![downloads](https://img.shields.io/npm/dm/@helderberto/standards)](https://www.npmjs.com/package/@helderberto/standards)

Start a project from a profile, then keep its shared files in step with [coding-standards](https://github.com/helderberto/coding-standards).

## Create

Start a project with [`@helderberto/create`](../create), which asks its questions and calls this package. To create one without prompts, such as in CI:

```sh
pnpm dlx @helderberto/standards create <profile> <name> [--pm pnpm|npm]
pnpm dlx @helderberto/standards profiles   # what each profile is for
```

[Creating projects](../../docs/creating-projects.md) covers each profile and what you get. Profiles are declared in [`src/profiles.ts`](./src/profiles.ts), templates live in [`templates/`](./templates/).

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

## Change a template

Templates live in [`templates/`](./templates/). A file or folder named with a leading `_` becomes a dotfile, because npm drops `.npmrc` and renames `.gitignore` when it packs.

`{{name}}` and the package manager placeholders are filled in when a project is created. A line holding only a placeholder that fills to nothing is dropped.

CI keeps the templates working:

- The `templates` job creates a project from every Node profile with pnpm. It installs the shared packages built from the same commit, then runs that project's checks. A rule change that breaks a template fails in the same pull request. `create --pm npm` still works but goes untested: add `npm` to the job's `pm` matrix to test it again.
- The `templates-go` job does the same for Go, against the `go/` module in the same commit.

Projects that already exist keep their copy of a template. Anything every project should get later belongs in `sync`, a shared config or `agents/`, not in a template.
