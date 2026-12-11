import { mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { create } from './create.ts';
import { drift } from './owned.ts';
import { PROFILES } from './profiles.ts';

let cwd = '';

async function filesIn(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
    .toSorted();
}

beforeEach(async () => {
  cwd = await mkdtemp(join(tmpdir(), 'standards-create-'));
});

afterEach(async () => {
  await rm(cwd, { recursive: true, force: true });
});

describe('create', () => {
  it.each(Object.keys(PROFILES))('starts a %s project that does not drift', async (profile) => {
    const dir = await create({ cwd, profile, name: '@acme/widget' });
    const files = await filesIn(dir);
    const contents = await Promise.all(files.map((file) => readFile(join(dir, file), 'utf8')));

    expect(dir).toBe(join(cwd, 'widget'));
    expect(files).toEqual(expect.arrayContaining(['AGENTS.md', 'README.md']));
    expect(files.filter((file) => file.split('/').some((part) => part.startsWith('_')))).toEqual(
      [],
    );
    expect(contents.filter((content) => content.includes('{{name}}'))).toEqual([]);
    expect(await drift(dir)).toEqual([]);
  });

  it('names a Node package after the name given', async () => {
    const dir = await create({ cwd, profile: 'ts-library', name: '@acme/widget' });
    const manifest: unknown = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));

    expect(manifest).toMatchObject({ name: '@acme/widget' });
    expect(await filesIn(dir)).toEqual(expect.arrayContaining(['.gitignore', '.npmrc']));
  });

  it('uses the name as the Go module path, with no Node files', async () => {
    const dir = await create({ cwd, profile: 'go', name: 'github.com/acme/widget' });

    expect(await readFile(join(dir, 'go.mod'), 'utf8')).toMatch(
      /^module github.com\/acme\/widget$/m,
    );
    expect(await filesIn(dir)).not.toContain('package.json');
    expect(await filesIn(dir)).not.toContain('.npmrc');
  });

  it('writes the agent rules for the profile only', async () => {
    const dir = await create({ cwd, profile: 'node-app', name: 'api' });
    const goDir = await create({ cwd, profile: 'go', name: 'tool' });
    const agents = await readFile(join(dir, 'AGENTS.md'), 'utf8');
    const goAgents = await readFile(join(goDir, 'AGENTS.md'), 'utf8');

    expect(agents).toContain('## Node app');
    expect(agents).toContain('## Node service');
    expect(agents).not.toContain('## React app');
    expect(goAgents).toContain('## Go');
    expect(goAgents).not.toContain('## Conventions');
  });

  it('uses pnpm by default', async () => {
    const dir = await create({ cwd, profile: 'react-app', name: 'web', release: true });
    const ci = await readFile(join(dir, '.github/workflows/ci.yml'), 'utf8');
    const manifest: unknown = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));

    expect(await filesIn(dir)).toContain('pnpm-workspace.yaml');
    expect(ci).toContain('pnpm install --frozen-lockfile');
    expect(ci).toMatch(/^ {6}- uses: pnpm\/action-setup@/m);
    expect(manifest).toMatchObject({ packageManager: expect.stringMatching(/^pnpm@/) });
  });

  it.each(['node-app', 'ts-library', 'react-library', 'react-app'])(
    'starts a %s project on npm with no trace of pnpm',
    async (profile) => {
      const dir = await create({ cwd, profile, name: 'web', release: true, pm: 'npm' });
      const files = (await filesIn(dir)).filter((file) => file !== 'AGENTS.md');
      const contents = await Promise.all(files.map((file) => readFile(join(dir, file), 'utf8')));

      expect(files.filter((file) => file.includes('pnpm'))).toEqual([]);
      expect(files.filter((_, index) => contents[index]?.includes('pnpm'))).toEqual([]);
      expect(await readFile(join(dir, '.github/workflows/ci.yml'), 'utf8')).toContain('npm ci');
    },
  );

  it('fills in the repository and the description', async () => {
    const dir = await create({
      cwd,
      profile: 'ts-library',
      name: 'widget',
      repository: 'acme/widget',
      description: 'Widgets for everyone',
    });
    const manifest: unknown = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));

    expect(manifest).toMatchObject({
      description: 'Widgets for everyone',
      repository: { type: 'git', url: 'git+https://github.com/acme/widget.git' },
    });
    expect(await readFile(join(dir, 'README.md'), 'utf8')).toContain('Widgets for everyone');
  });

  it('adds the release workflow only when asked', async () => {
    const plain = await create({ cwd, profile: 'ts-library', name: 'plain' });
    const released = await create({ cwd, profile: 'ts-library', name: 'released', release: true });

    expect(await filesIn(plain)).not.toContain('.github/workflows/release.yml');
    expect(await filesIn(released)).toContain('.github/workflows/release.yml');
  });

  it('refuses a release for a profile that has none', async () => {
    await expect(create({ cwd, profile: 'go', name: 'tool', release: true })).rejects.toThrow(
      'go: no release workflow yet',
    );
  });

  it('refuses a folder that already exists', async () => {
    await mkdir(join(cwd, 'widget'));

    await expect(create({ cwd, profile: 'ts-library', name: 'widget' })).rejects.toThrow(
      'widget: folder already exists',
    );
  });

  it('refuses an unknown profile', async () => {
    await expect(create({ cwd, profile: 'rust', name: 'widget' })).rejects.toThrow(
      `rust: unknown profile, pick one of ${Object.keys(PROFILES).join(', ')}`,
    );
  });
});
