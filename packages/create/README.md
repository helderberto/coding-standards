# @helderberto/create

[![npm](https://img.shields.io/npm/v/@helderberto/create)](https://www.npmjs.com/package/@helderberto/create) [![downloads](https://img.shields.io/npm/dm/@helderberto/create)](https://www.npmjs.com/package/@helderberto/create)

Start a project from a [coding-standards](https://github.com/helderberto/coding-standards) profile.

```sh
pnpm create @helderberto
npm create @helderberto
```

It asks for the profile, the name, the package manager, a description, the GitHub repository and whether to add a release workflow. Then it offers to run `git init` and the install.

Pass the profile and the name to skip those two questions:

```sh
pnpm create @helderberto react-app web
```

[Creating projects](https://github.com/helderberto/coding-standards/blob/main/docs/creating-projects.md) covers each profile and what you get.

The work is done by [`@helderberto/standards`](../standards), which also keeps the project's shared files in step afterwards.
