import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { publish } from './publish.ts';
import type { Command, Run } from './runner.ts';

let root = '';
const logs: string[] = [];
const log = (line: string) => {
  logs.push(line);
};

function registryWith(published: readonly string[]) {
  const calls: Command[] = [];
  const run: Run = async (command) => {
    calls.push(command);
    const [action, target] = command.args;
    if (command.cmd === 'npm' && action === 'view') {
      if (!published.includes(target ?? '')) {
        throw new Error('E404');
      }
      return `${target?.split('@').at(-1)}\n`;
    }
    if (command.cmd === 'pnpm') {
      await writeFile(join(command.args[2] ?? '', 'tool-1.0.0.tgz'), '');
    }
    return '';
  };
  return { run, calls };
}

const commands = (calls: readonly Command[]) =>
  calls.map(({ cmd, args }) =>
    `${cmd} ${args.join(' ')}`.replace(/\/\S+release-pack-\w+/, '<tgz>'),
  );

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'release-publish-'));
  logs.length = 0;
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'tool', version: '1.0.0' }));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('publish', () => {
  it('publishes with npm in an npm project', async () => {
    const { run, calls } = registryWith([]);

    await publish({ root, run, log, dryRun: false });

    expect(commands(calls)).toEqual(['npm view tool@1.0.0 version', 'npm publish']);
    expect(calls[1]?.cwd).toBe(root);
    expect(logs).toEqual(['tool: published 1.0.0']);
  });

  it('packs with pnpm and publishes the tarball with npm in a pnpm project', async () => {
    await writeFile(join(root, 'pnpm-lock.yaml'), '');
    const { run, calls } = registryWith([]);

    await publish({ root, run, log, dryRun: true });

    expect(commands(calls)).toEqual([
      'npm view tool@1.0.0 version',
      'pnpm pack --pack-destination <tgz>',
      'npm publish <tgz>/tool-1.0.0.tgz --dry-run',
    ]);
  });

  it('hands npm publish the terminal, so npm can ask for 2FA', async () => {
    await writeFile(join(root, 'pnpm-lock.yaml'), '');
    const npm = registryWith([]);
    await publish({ root, run: npm.run, log, dryRun: false });
    await rm(join(root, 'pnpm-lock.yaml'));
    const pnpm = registryWith([]);
    await publish({ root, run: pnpm.run, log, dryRun: false });

    const publishes = [...npm.calls, ...pnpm.calls].filter(({ args }) => args[0] === 'publish');

    expect(publishes).toHaveLength(2);
    expect(publishes.every(({ interactive }) => interactive === true)).toBe(true);
  });

  it('passes a one-time password to npm publish', async () => {
    await writeFile(join(root, 'pnpm-lock.yaml'), '');
    const { run, calls } = registryWith([]);

    await publish({ root, run, log, dryRun: false, otp: '123456' });

    expect(commands(calls).at(-1)).toBe('npm publish <tgz>/tool-1.0.0.tgz --otp=123456');
  });

  it('skips versions already on the registry and private packages', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ workspaces: ['packages/*'] }));
    await mkdir(join(root, 'packages/a'), { recursive: true });
    await mkdir(join(root, 'packages/b'), { recursive: true });
    await writeFile(
      join(root, 'packages/a/package.json'),
      JSON.stringify({ name: 'a', version: '1.0.0' }),
    );
    await writeFile(
      join(root, 'packages/b/package.json'),
      JSON.stringify({ name: 'b', private: true }),
    );
    const { run, calls } = registryWith(['a@1.0.0']);

    await publish({ root, run, log, dryRun: false });

    expect(commands(calls)).toEqual(['npm view a@1.0.0 version']);
    expect(logs).toEqual(['a: 1.0.0 is already published', 'b: private, not published']);
  });
  it('publishes every package when one fails, then fails naming it', async () => {
    await writeFile(join(root, 'package.json'), JSON.stringify({ workspaces: ['packages/*'] }));
    await mkdir(join(root, 'packages/a'), { recursive: true });
    await mkdir(join(root, 'packages/b'), { recursive: true });
    await writeFile(
      join(root, 'packages/a/package.json'),
      JSON.stringify({ name: 'a', version: '1.0.0' }),
    );
    await writeFile(
      join(root, 'packages/b/package.json'),
      JSON.stringify({ name: 'b', version: '1.0.0' }),
    );
    const { run: registry, calls } = registryWith([]);
    const run: Run = async (command) => {
      if (command.args[0] === 'publish' && command.cwd.endsWith('packages/a')) {
        calls.push(command);
        throw new Error('ENEEDAUTH');
      }
      return registry(command);
    };

    await expect(publish({ root, run, log, dryRun: false })).rejects.toThrow(
      'a@1.0.0 failed to publish: ENEEDAUTH',
    );
    expect(logs).toEqual(['a: failed to publish 1.0.0: ENEEDAUTH', 'b: published 1.0.0']);
  });
});
