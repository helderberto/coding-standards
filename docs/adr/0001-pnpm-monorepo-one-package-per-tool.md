# A pnpm monorepo with one package per tool, named `<tool>-config`

Five projects copy the same ESLint, Prettier, TypeScript, Vitest and hook setup, and each copy drifts. One pnpm monorepo publishes a package per tool, so a project installs only what it runs, and one fix reaches every project through a Renovate bump.

Each package is named after its tool, with the `-config` suffix: `@helderberto/eslint-config`, `@helderberto/vitest-config`. It's the npm convention, and commitlint and Renovate expand a bare scope to `@scope/<tool>-config`. An agent reading `package.json` knows which tool's docs apply. `@helderberto/tsconfig` follows that tool's own convention, with no suffix. `@helderberto/release` is a tool, not a config.

Considered: one package for every tool, like `@vercel/style-guide`. It releases once and keeps versions in step, but a project that only wants Prettier installs ESLint too.
