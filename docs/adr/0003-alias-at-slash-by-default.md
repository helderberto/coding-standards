# `@/*` by default, `#/*` for Node apps that run TypeScript natively

Projects import across folders through `@/*`, mapped to `src/*` in tsconfig `paths`. Vite, Vitest and Next.js resolve it, and it's the most common alias in React projects.

Node ignores tsconfig `paths`, so a Node app that runs its TypeScript natively, with no loader or build, uses `#/*` instead: `"imports": { "#/*": "./src/*/index.ts" }` in `package.json`. Node resolves `#` imports itself, and `#/` needs Node 24.14 or 25.4. The `node-app` presets assume `#/*`; a Node app that builds or uses a loader can switch to `@/*`.

Considered: `#/*` everywhere, since Vite, Vitest and Next.js read `imports` too. Few React projects use it yet, so `@/*` stays the default until that changes.
