# Node and React best practices

The presets and guides adopt the rules from Node's security guide, the Express production guides, OWASP's Node.js cheat sheet, 12-factor and react.dev that catch real mistakes:

- The Node presets turn on typescript-eslint's promise rules, which need type information. A promise nobody awaits fails silently, and an unhandled rejection stops Node. Only the Node presets pay for type-aware linting: on React apps the same rules mostly flag framework patterns, such as TanStack Router's `throw redirect()`, and slow every lint.
- Every preset rejects `eval` and its kin.
- The React presets add four `@eslint-react` rules: a `type` on buttons, `rel` on new-tab links, and stable context values and default props.
- The rest is guidance: `agents/node-service.md` for config, errors, input, logs, shutdown and HTTP; the React guides for state, effects, memoization, security, performance and accessibility; `general.md` for named constants instead of magic values.

Each rule was linted against corpore, sandwright, grove's site and helderberto.com before release, so its cost was known.

Considered: `@typescript-eslint/no-magic-numbers`. It flagged hundreds of numbers per project, including the values that define constants, so named constants stay guidance. Also considered: `no-console` in Node presets, which would fail CLIs that print on purpose, and `eslint-plugin-security` and `eslint-plugin-n`, which add dependencies for rules that are noisy or that TypeScript already covers.
