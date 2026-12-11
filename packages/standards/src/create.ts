import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

import { sync } from './owned.ts';
import { AGENTS_DIR, TEMPLATES_DIR, dotName } from './paths.ts';
import { PROFILES } from './profiles.ts';

const NAME_PLACEHOLDER = /\{\{name\}\}/g;

interface CreateOptions {
  readonly cwd: string;
  readonly profile: string;
  readonly name: string;
  readonly release?: boolean;
}

async function copyTemplate({
  template,
  dir,
  name,
}: {
  template: string;
  dir: string;
  name: string;
}) {
  const source = join(TEMPLATES_DIR, template);
  const entries = await readdir(source, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  await Promise.all(
    files.map(async (entry) => {
      const from = join(entry.parentPath, entry.name);
      const relative = from
        .slice(source.length + 1)
        .split('/')
        .map(dotName)
        .join('/');
      const to = join(dir, relative);
      const content = await readFile(from, 'utf8');
      await mkdir(dirname(to), { recursive: true });
      await writeFile(to, content.replace(NAME_PLACEHOLDER, name));
    }),
  );
}

async function agentsFile(agents: readonly string[]): Promise<string> {
  const sections = await Promise.all(
    agents.map((agent) => readFile(join(AGENTS_DIR, `${agent}.md`), 'utf8')),
  );
  return `# AGENTS.md\n\n${sections.map((section) => section.trim()).join('\n\n')}\n`;
}

export async function create({ cwd, profile, name, release }: CreateOptions): Promise<string> {
  const chosen = PROFILES[profile];
  if (!chosen) {
    throw new Error(`${profile}: unknown profile, pick one of ${Object.keys(PROFILES).join(', ')}`);
  }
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
  const templates =
    release && chosen.release ? [...chosen.templates, chosen.release] : chosen.templates;
  for (const template of templates) {
    await copyTemplate({ template, dir, name });
  }
  await writeFile(join(dir, 'AGENTS.md'), await agentsFile(chosen.agents));
  await sync(dir);
  return dir;
}
