import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { EXIT, main } from './main.ts';
import { PROFILES } from './profiles.ts';

let root = '';
let lines: string[] = [];

const run = (argv: string[]) => main({ argv, root, log: (line) => lines.push(line) });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'standards-main-'));
  lines = [];
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('main', () => {
  it('lists drifted files and fails the check', async () => {
    expect(await run(['check'])).toBe(EXIT.drift);
    expect(lines).toEqual([
      'drifted .editorconfig',
      'drifted .gitattributes',
      'Run `standards sync` to fix.',
    ]);
  });

  it('passes the check after a sync', async () => {
    expect(await run(['sync'])).toBe(EXIT.ok);
    expect(lines).toEqual(['wrote .editorconfig', 'wrote .gitattributes']);
    expect(await run(['check'])).toBe(EXIT.ok);
  });

  it('creates a project and prints the next steps', async () => {
    expect(await run(['create', 'ts-library', 'widget'])).toBe(EXIT.ok);
    expect(lines).toEqual(['Created widget', 'cd widget', 'git init', 'pnpm install']);
  });

  it('creates on npm when asked', async () => {
    expect(await run(['create', 'ts-library', 'widget', '--pm', 'npm'])).toBe(EXIT.ok);
    expect(lines).toEqual(['Created widget', 'cd widget', 'git init', 'npm install']);
  });

  it('refuses a package manager it does not know', async () => {
    expect(await run(['create', 'ts-library', 'widget', '--pm', 'yarn'])).toBe(EXIT.error);
    expect(lines).toEqual(['yarn: unknown package manager, pick one of pnpm, npm']);
  });

  it('prints the Go next steps', async () => {
    expect(await run(['create', 'go', 'github.com/acme/tool'])).toBe(EXIT.ok);
    expect(lines).toEqual([
      'Created tool',
      'cd tool',
      'git init',
      'go get -tool github.com/helderberto/coding-standards/go/cmd/standards@latest',
      'go tool standards sync',
      'go mod tidy',
    ]);
  });

  it('reports an error without a stack', async () => {
    await writeFile(join(root, 'widget'), '');

    expect(await run(['create', 'ts-library', 'widget'])).toBe(EXIT.error);
    expect(lines).toEqual(['widget: folder already exists']);
  });

  it('describes every profile, so the choice is easy', async () => {
    expect(await run(['profiles'])).toBe(EXIT.ok);

    for (const [name, profile] of Object.entries(PROFILES)) {
      expect(lines).toContain(`${name}: ${profile.summary}`);
      expect(lines).toContain(`  pick when: ${profile.pickWhen}`);
      expect(lines).toContain(`  not for:   ${profile.notFor}`);
      expect(lines).toContain(`  stack:     ${profile.stack.join(', ')}`);
    }
  });

  it.each([[[]], [['deploy']], [['create', 'go']], [['check', 'extra']], [['profiles', 'go']]])(
    'prints usage for %j',
    async (argv) => {
      expect(await run(argv)).toBe(EXIT.usage);
      expect(lines[0]).toMatch(/^Usage: standards/);
    },
  );
});
