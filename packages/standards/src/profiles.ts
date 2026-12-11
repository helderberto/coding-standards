interface Profile {
  readonly summary: string;
  readonly pickWhen: string;
  readonly notFor: string;
  readonly stack: readonly string[];
  readonly templates: readonly string[];
  // The template a release adds, or null when the profile has none yet.
  readonly release: string | null;
  readonly agents: readonly string[];
  readonly nextSteps: readonly string[];
}

// lefthook installs its hooks on install, so the folder must be a git repository first.
const NODE_STEPS = ['git init', '{{pm}} install'];
const GO_STEPS = [
  'git init',
  'go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest',
  'go tool standards sync',
  'go mod tidy',
];
const NODE_TOOLS = ['TypeScript', 'ESLint', 'Prettier', 'Vitest', 'lefthook', 'pnpm'];

export const PROFILES: Readonly<Record<string, Profile>> = {
  'node-app': {
    summary: 'an HTTP API or backend that Node runs as a long-lived process',
    pickWhen:
      'a backend whose types the frontend shares, an LLM app, an MCP server, or repo scripts',
    notFor: 'code other projects install (ts-library), or a service that ships as one binary (go)',
    stack: [
      'Node runs TypeScript with no build',
      'Express 5',
      'oRPC with OpenAPI per version',
      'Zod',
      'pino',
      'helmet',
      ...NODE_TOOLS,
    ],
    templates: ['node', 'node-app'],
    release: 'release',
    agents: ['general', 'node-app', 'node-service'],
    nextSteps: NODE_STEPS,
  },
  'ts-library': {
    summary: 'a TypeScript package other projects install, with no React',
    pickWhen: 'shared logic that runs in Node, the browser, or both',
    notFor: 'components or hooks (react-library), or an app nobody installs (node-app)',
    stack: ['tsdown: ESM, CommonJS and types', ...NODE_TOOLS],
    templates: ['node', 'ts-library'],
    release: 'release',
    agents: ['general', 'ts-library'],
    nextSteps: NODE_STEPS,
  },
  'react-library': {
    summary: 'React components or hooks other projects install',
    pickWhen: 'UI or hooks shared by more than one React app',
    notFor: 'logic with no React (ts-library), or a whole app (react-app)',
    stack: ['React as a peer', 'tsdown', 'Testing Library', 'jsdom', ...NODE_TOOLS],
    templates: ['node', 'react-library'],
    release: 'release',
    agents: ['general', 'react-library'],
    nextSteps: NODE_STEPS,
  },
  'react-app': {
    summary: 'a browser app that Vite builds into static files',
    pickWhen: 'a dashboard, tool or app behind a sign-in, where search engines do not matter',
    notFor: 'pages that need server rendering or SEO: use a framework such as TanStack Start',
    stack: ['React', 'Vite', 'Testing Library', 'jsdom', ...NODE_TOOLS],
    templates: ['node', 'react-app'],
    release: 'release',
    agents: ['general', 'react-app'],
    nextSteps: NODE_STEPS,
  },
  go: {
    summary: 'a CLI, TUI, crawler, worker or small service that ships as one binary',
    pickWhen: 'users install it, or it runs as a daemon with heavy concurrency',
    notFor: 'a backend whose types a TypeScript frontend shares (node-app)',
    stack: ['Go', 'testify', 'golangci-lint', 'lefthook'],
    templates: ['go'],
    release: null,
    agents: ['go'],
    nextSteps: GO_STEPS,
  },
};
