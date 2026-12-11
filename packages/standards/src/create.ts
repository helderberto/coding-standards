import { access, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

import { MANAGER_VARS } from './manager.ts';
import type { PackageManager } from './manager.ts';
import { describeInReadme, writeManifest } from './manifest.ts';
import { sync } from './owned.ts';
import { AGENTS_DIR } from './paths.ts';
import { PROFILES } from './profiles.ts';
import { copyTemplate, fill } from './template.ts';

const NODE_TEMPLATE = 'node';

export interface CreateOptions {
  readonly cwd: string;
  readonly profile: string;
  readonly name: string;
  readonly release?: boolean;
  readonly pm?: PackageManager;
  readonly repository?: string;
  readonly description?: string;
}

async function agentsFile(agents: readonly string[]): Promise<string> {
  const sections = await Promise.all(
    agents.map((agent) => readFile(join(AGENTS_DIR, `${agent}.md`), 'utf8')),
  );
  return `# AGENTS.md\n\n${sections.map((section) => section.trim()).join('\n\n')}\n`;
}

function profileOf(profile: string) {
  const chosen = PROFILES[profile];
  if (!chosen) {
    throw new Error(`${profile}: unknown profile, pick one of ${Object.keys(PROFILES).join(', ')}`);
  }
  return chosen;
}

export function nextSteps({ profile, pm = 'pnpm' }: { profile: string; pm?: PackageManager }) {
  return profileOf(profile).nextSteps.map((step) =>
    fill({ content: step, vars: MANAGER_VARS[pm] }),
  );
}

export async function create(options: CreateOptions): Promise<string> {
  const { cwd, profile, name, release, pm = 'pnpm' } = options;
  const chosen = profileOf(profile);
  const folder = basename(name);
  const dir = join(cwd, folder);
  const taken = await access(dir).then(
    () => true,
    () => false,
  );
  if (taken) {
    throw new Error(`${folder}: folder already exists`);
  }
  if (release && !chosen.release) {
    throw new Error(`${profile}: no release workflow yet`);
  }
  const isNode = chosen.templates.includes(NODE_TEMPLATE);
  const templates = [
    ...chosen.templates,
    ...(isNode ? [pm] : []),
    ...(release && chosen.release ? [chosen.release] : []),
  ];
  const vars = { name, ...MANAGER_VARS[pm] };
  for (const template of templates) {
    await copyTemplate({ template, dir, vars });
  }
  if (isNode) {
    await writeManifest({
      dir,
      pm,
      repository: options.repository,
      description: options.description,
    });
  }
  await describeInReadme({ dir, description: options.description });
  await writeFile(join(dir, 'AGENTS.md'), await agentsFile(chosen.agents));
  await sync(dir);
  return dir;
}
