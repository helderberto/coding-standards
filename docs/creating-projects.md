# Creating projects

Start every new project with one command. It writes a project that already follows these standards, with passing tests and CI.

The project then keeps its shared files in step for as long as it lives.

## Start a project

```sh
pnpm create @helderberto
```

Or with npm:

```sh
npm create @helderberto
```

The command asks for:

1. **The profile**: what you're building. See [Pick a profile](#pick-a-profile).
2. **The name**: the folder and the package name, such as `my-app` or `@scope/my-lib`. For Go, the module path, such as `github.com/you/tool`.
3. **The package manager**: pnpm or npm. Node profiles only.
4. **A description**: one line, written to `package.json` and `README.md`. Optional.
5. **The GitHub repository**: as `owner/repo`, written to `package.json`. Optional, but a release needs it.
6. **A release workflow**: opt-in. See [Release](#release).
7. **Whether to set it up now**: runs `git init` and the install for you.

To skip the first two questions, pass the profile and the name:

```sh
pnpm create @helderberto react-app web
```

## Pick a profile

| Profile         | Pick it for                                                        | Not for                                            |
| --------------- | ------------------------------------------------------------------ | -------------------------------------------------- |
| `node-app`      | an HTTP API or backend, an LLM app, an MCP server, or repo scripts | code other projects install, or a single binary    |
| `ts-library`    | shared logic that runs in Node, the browser, or both               | components or hooks, or an app nobody installs     |
| `react-library` | UI or hooks shared by more than one React app                      | logic with no React, or a whole app                |
| `react-app`     | a dashboard, tool or app behind a sign-in                          | pages that need server rendering or SEO            |
| `go`            | a CLI, TUI, crawler, worker or small service shipped as one binary | a backend whose types a TypeScript frontend shares |

To print the full list, with each profile's stack:

```sh
pnpm dlx @helderberto/standards profiles
```

[ADR 0017](./adr/0017-language-per-project-type.md) explains why each kind of project gets its language.

## What you get

Every project starts with:

- The shared configs wired for its profile: TypeScript, ESLint, Prettier, Vitest and lefthook, or golangci-lint for Go.
- A test that passes, beside the code it tests.
- `AGENTS.md`, built from the profile's rules in [`agents/`](../agents/), so any coding agent follows them.
- CI on GitHub Actions, and Dependabot for packages and actions.
- `.editorconfig`, `.gitattributes` and `.npmrc`, owned by this repo. The `sync` command rewrites them when they change here. See [Keep a project in step](#keep-a-project-in-step).

### CI

The `CI` workflow runs on every pull request and every push to `main`, in one job: install, typecheck, lint, format check, unit and integration tests, then build.

`react-app` adds an `E2E` workflow that runs Playwright against the built app. It runs beside `CI` instead of after it, so the fast checks report first.

Both follow GitHub's hardening advice: actions pinned to a commit SHA, read-only permissions, a timeout on every job, and no stored credentials. A new push to a pull request cancels its older run; runs on `main` always finish.

### The node-app layout

`node-app` builds an API the way [corpore](https://github.com/helderberto/corpore)'s does:

```
src/
  contract/v1/      routes, inputs and outputs, with Zod
  http/v1/          implements the contract; thin handlers
  modules/<domain>/ domain logic, with no Express or oRPC
  lib/              logger, shutdown, error handler
  config/           the parsed environment
  app.ts            the Express shell
  main.ts           starts the server
```

The contract is the single source of truth. [oRPC](https://orpc.unnoq.com) routes and validates each request from it, and serves its OpenAPI document at `/v1/openapi.json`. The API is plain REST: `GET /v1/greetings/Ada` returns JSON.

Within a version, change the API only by adding to it. A breaking change goes in `contract/v2`, served beside `v1`. [`agents/node-service.md`](../agents/node-service.md) has the rest of the rules.

## Release

Say yes to the release question, and the project gets `release.yml`. On every push to `main` it runs CI, then releases when `CHANGELOG.md` lists entries under `[Unreleased]`.

A release bumps the version, tags it and creates the GitHub release. [`@helderberto/release`](../packages/release) does the work.

Before the first release:

1. Set the GitHub repository, so the changelog can link to it.
2. Run `release draft` to write the changelog from your commits, then edit it.
3. To publish to npm, publish the package once by hand, add this workflow as its trusted publisher on npmjs.com, and set the repository variable `NPM_PUBLISH` to `true`.

<details>
<summary>Add the release workflow to an existing project</summary>

Copy [`templates/release/`](../packages/standards/templates/release/) into the project. Then replace each placeholder with what your package manager uses:

| Placeholder     | pnpm                                       | npm             |
| --------------- | ------------------------------------------ | --------------- |
| `{{run}}`       | `pnpm`                                     | `npm run`       |
| `{{install}}`   | `pnpm install --frozen-lockfile`           | `npm ci`        |
| `{{pm}}`        | `pnpm`                                     | `npm`           |
| `{{pnpmSetup}}` | the `pnpm/action-setup` step from `ci.yml` | delete the line |

Go has no release workflow yet.

</details>

## Keep a project in step

Some files can't extend a shared config: `.editorconfig`, `.gitattributes` and `.npmrc`. `sync` writes them from this repo, and `check` fails when one differs.

```sh
npm pkg set scripts.standards=standards
npm run standards -- sync    # write the files
npm run standards -- check   # exit 1 when one differs
```

Edit those files here, in [`packages/standards/files/`](../packages/standards/files/), never in a project. Go projects run `go tool standards sync` instead; see the [Go README](../go/README.md).

To change a template itself, see [Change a template](../packages/standards/README.md#change-a-template).
