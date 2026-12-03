# Prettier on its own, ESLint without formatting rules, lefthook for hooks

Prettier formats every project with one config: single quotes, semicolons, `printWidth: 100`. It runs as its own step (`format:check`), not inside ESLint. ESLint gets `eslint-config-prettier`, which turns its formatting rules off. That keeps lint output to real problems, and lint runs faster.

ESLint enforces the conventions agents tend to slip on: `curly: all`, `@typescript-eslint/max-params` at 2 (pass an options object instead), `max-lines` at 200, no `any`, no enums, named exports only.

Git hooks run through lefthook. It reads one YAML file, runs jobs in parallel, and passes staged files itself, so lint-staged isn't needed. Commits follow Conventional Commits, asked for in `AGENTS.md` but not checked by a hook. `release draft` reads them, and a person edits the draft before release, so a stray message costs an edit, not a blocked commit.

Considered: husky and lint-staged, which three of the five projects use today. That's two tools to configure where lefthook is one.
