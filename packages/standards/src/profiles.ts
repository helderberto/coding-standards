interface Profile {
  readonly templates: readonly string[];
  readonly agents: readonly string[];
  readonly nextSteps: readonly string[];
}

const NODE_AGENTS = ['general'];
const NODE_STEPS = ['pnpm install'];
const GO_STEPS = [
  'go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest',
  'go tool standards sync',
  'go mod tidy',
];

function node({ profile, agents }: { profile: string; agents: readonly string[] }): Profile {
  return {
    templates: ['node', profile],
    agents: [...NODE_AGENTS, profile, ...agents],
    nextSteps: NODE_STEPS,
  };
}

export const PROFILES: Readonly<Record<string, Profile>> = {
  'node-app': node({ profile: 'node-app', agents: ['node-service'] }),
  'ts-library': node({ profile: 'ts-library', agents: [] }),
  'react-library': node({ profile: 'react-library', agents: [] }),
  'react-app': node({ profile: 'react-app', agents: [] }),
  go: { templates: ['go'], agents: ['go'], nextSteps: GO_STEPS },
};
