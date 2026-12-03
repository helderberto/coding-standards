import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const packageDir = fileURLToPath(new URL('.', import.meta.url));
const lefthook = join(packageDir, 'node_modules/.bin/lefthook');
const installPath = 'node_modules/@helderberto/lefthook-config';

type Layout = 'npm' | 'pnpm';

const installers = {
  npm: (root: string) => {
    copyPackage(join(root, installPath));
  },
  pnpm: (root: string) => {
    const storePath = join(
      root,
      'node_modules/.pnpm/@helderberto+lefthook-config@0.0.0',
      installPath,
    );
    copyPackage(storePath);
    mkdirSync(join(root, 'node_modules/@helderberto'), { recursive: true });
    symlinkSync(storePath, join(root, installPath), 'dir');
  },
} as const satisfies Record<Layout, (root: string) => void>;

let fixturesDir = '';

beforeAll(() => {
  fixturesDir = mkdtempSync(join(tmpdir(), 'lefthook-config-'));
});

afterAll(() => {
  rmSync(fixturesDir, { recursive: true, force: true });
});

function copyPackage(target: string) {
  mkdirSync(target, { recursive: true });
  cpSync(join(packageDir, 'lefthook.yml'), join(target, 'lefthook.yml'));
}

function hookEnv() {
  return Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.toLowerCase().startsWith('npm_')),
  );
}

function run(root: string, args: string[]) {
  return execFileSync(args[0] ?? '', args.slice(1), {
    cwd: root,
    env: hookEnv(),
    encoding: 'utf8',
  });
}

function createConsumer(layout: Layout) {
  const root = mkdtempSync(join(fixturesDir, `${layout}-`));
  run(root, ['git', 'init', '--quiet']);
  installers[layout](root);
  writeFileSync(join(root, 'lefthook.yml'), `extends:\n  - ${installPath}/lefthook.yml\n`);
  return root;
}

describe.each(['npm', 'pnpm'] as const)('extended from a %s install', (layout) => {
  it('merges the shared hooks into the consumer config', () => {
    const root = createConsumer(layout);

    const config: unknown = JSON.parse(run(root, [lefthook, 'dump', '--format', 'json']));

    expect(config).toMatchObject({
      'pre-commit': {
        parallel: true,
        jobs: [
          {
            name: 'format',
            run: 'npm run format:staged -- {staged_files}',
            stage_fixed: true,
          },
          {
            name: 'lint',
            glob: ['*.{ts,tsx}'],
            run: 'npm run lint:staged -- {staged_files}',
          },
        ],
      },
      'commit-msg': {
        jobs: [{ name: 'commitlint', run: 'npm run lint:commit -- {1}' }],
      },
    });
  });

  it('never calls pnpm or npx', () => {
    const root = createConsumer(layout);

    const config = run(root, [lefthook, 'dump']);

    expect(config).not.toMatch(/\b(pnpm|npx)\b/);
  });
});

describe('pre-commit', () => {
  it('passes staged files to the consumer scripts', () => {
    const root = createConsumer('pnpm');
    writeFileSync(
      join(root, 'record.mjs'),
      "import { appendFileSync } from 'node:fs';\n" +
        "appendFileSync('calls.log', process.argv.slice(2).join(' ') + '\\n');\n",
    );
    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({
        scripts: {
          'format:staged': 'node record.mjs format',
          'lint:staged': 'node record.mjs lint',
        },
      }),
    );
    writeFileSync(join(root, 'a.ts'), '');
    writeFileSync(join(root, 'b.md'), '');
    run(root, ['git', 'add', 'a.ts', 'b.md']);

    run(root, [lefthook, 'run', 'pre-commit']);

    const calls = readFileSync(join(root, 'calls.log'), 'utf8').trim().split('\n').toSorted();
    expect(calls).toEqual(['format a.ts b.md', 'lint a.ts']);
  });
});
