import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main } from './main.ts';
import type { Command, Ui } from './main.ts';

interface Answers {
  readonly profile?: string | null;
  readonly name?: string | null;
  readonly setup?: boolean | null;
  readonly release?: boolean | null;
  readonly pm?: 'pnpm' | 'npm' | null;
  readonly description?: string | null;
  readonly repository?: string | null;
}

let cwd = '';
let asked: string[] = [];
let ran: Command[] = [];
let shown: { done?: readonly string[]; failed?: string } = {};

function fakeUi(answers: Answers = {}): Ui {
  return {
    intro: () => undefined,
    pickProfile: async () => {
      asked.push('profile');
      return answers.profile ?? null;
    },
    askName: async () => {
      asked.push('name');
      return answers.name ?? null;
    },
    pickManager: async () => {
      asked.push('pm');
      return answers.pm === undefined ? 'pnpm' : answers.pm;
    },
    askDescription: async () => {
      asked.push('description');
      return answers.description === undefined ? '' : answers.description;
    },
    askRepository: async () => {
      asked.push('repository');
      return answers.repository === undefined ? '' : answers.repository;
    },
    confirmRelease: async () => {
      asked.push('release');
      return answers.release ?? false;
    },
    confirmSetup: async () => answers.setup ?? null,
    step: (_label, work) => work(),
    done: (lines) => {
      shown = { ...shown, done: lines };
    },
    fail: (message) => {
      shown = { ...shown, failed: message };
    },
  };
}

const exec = async (command: Command) => {
  ran.push(command);
};

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

beforeEach(async () => {
  cwd = await mkdtemp(join(tmpdir(), 'create-'));
  asked = [];
  ran = [];
  shown = {};
});

afterEach(async () => {
  await rm(cwd, { recursive: true, force: true });
});

describe('main', () => {
  it('creates from arguments, then sets the project up', async () => {
    const ui = fakeUi({ setup: true });

    expect(await main({ argv: ['ts-library', 'widget'], cwd, ui, exec })).toBe(0);
    expect(asked).toEqual(['pm', 'description', 'repository', 'release']);
    expect(await exists(join(cwd, 'widget', 'package.json'))).toBe(true);
    expect(ran.map(({ command, args }) => [command, ...args].join(' '))).toEqual([
      'git init',
      'pnpm install',
    ]);
    expect(ran.every((command) => command.cwd === join(cwd, 'widget'))).toBe(true);
    expect(shown.done).toEqual(['cd widget']);
  });

  it('asks for the profile and the name it was not given', async () => {
    const ui = fakeUi({ profile: 'react-app', name: 'web', setup: false });

    expect(await main({ argv: [], cwd, ui, exec })).toBe(0);
    expect(asked).toEqual(['profile', 'name', 'pm', 'description', 'repository', 'release']);
    expect(await exists(join(cwd, 'web', 'index.html'))).toBe(true);
  });

  it('adds the release workflow when asked', async () => {
    const ui = fakeUi({ release: true, setup: false });

    await main({ argv: ['ts-library', 'widget'], cwd, ui, exec });

    expect(asked).toEqual(['pm', 'description', 'repository', 'release']);
    expect(await exists(join(cwd, 'widget', '.github', 'workflows', 'release.yml'))).toBe(true);
  });

  it('writes the package manager, description and repository it is given', async () => {
    const ui = fakeUi({
      pm: 'npm',
      description: 'Widgets',
      repository: 'acme/widget',
      setup: true,
    });

    await main({ argv: ['ts-library', 'widget'], cwd, ui, exec });
    const manifest: unknown = JSON.parse(
      await readFile(join(cwd, 'widget', 'package.json'), 'utf8'),
    );

    expect(manifest).toMatchObject({
      description: 'Widgets',
      repository: { url: 'git+https://github.com/acme/widget.git' },
    });
    expect(await exists(join(cwd, 'widget', 'pnpm-workspace.yaml'))).toBe(false);
    expect(ran.map(({ command, args }) => [command, ...args].join(' '))).toEqual([
      'git init',
      'npm install',
    ]);
  });

  it('does not offer a release to a profile without one', async () => {
    await main({ argv: ['go', 'example.com/tool'], cwd, ui: fakeUi({ setup: false }), exec });

    expect(asked).toEqual([]);
  });

  it('prints the setup steps when they are declined', async () => {
    const ui = fakeUi({ setup: false });

    await main({ argv: ['ts-library', 'widget'], cwd, ui, exec });

    expect(ran).toEqual([]);
    expect(shown.done).toEqual(['cd widget', 'git init', 'pnpm install']);
  });

  it('stops without creating anything when a prompt is cancelled', async () => {
    expect(await main({ argv: [], cwd, ui: fakeUi(), exec })).toBe(1);
    expect(shown.failed).toBe('Cancelled');
    expect(await exists(join(cwd, 'widget'))).toBe(false);
  });

  it('reports an unknown profile', async () => {
    expect(await main({ argv: ['rust', 'widget'], cwd, ui: fakeUi(), exec })).toBe(1);
    expect(shown.failed).toMatch(/^rust: unknown profile/);
  });

  it('reports a failed setup step', async () => {
    const failing = async () => {
      throw new Error('pnpm: command not found');
    };

    const code = await main({
      argv: ['ts-library', 'widget'],
      cwd,
      ui: fakeUi({ setup: true }),
      exec: failing,
    });

    expect(code).toBe(1);
    expect(shown.failed).toBe('pnpm: command not found');
  });
});
