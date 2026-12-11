import { appendFile, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import type { Context } from './context.ts';
import { check } from './check.ts';
import { cut } from './cut.ts';
import type { Cut } from './cut.ts';
import { draft } from './draft.ts';
import { publish } from './publish.ts';
import type { Run } from './runner.ts';

const USAGE =
  'Usage: release <draft|cut|publish|check> [--package <name>] [--dry-run] [--otp <code>] [--base <ref>]';

const EXIT = { ok: 0, failed: 1 } as const;

export interface MainOptions {
  readonly argv: readonly string[];
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly root: string;
  readonly run: Run;
  readonly log: (line: string) => void;
  readonly date: string;
}

async function toGitHubOutput({ output, cuts }: { output: string; cuts: readonly Cut[] }) {
  const dir = await mkdtemp(join(tmpdir(), 'release-notes-'));
  const releases = await Promise.all(
    cuts.map(async ({ name, version, tag, notes }) => {
      const notesFile = join(dir, `${tag.replace(/[^\w.-]/g, '-')}.md`);
      await writeFile(notesFile, `${notes}\n`);
      return { name, version, tag, notesFile };
    }),
  );
  await appendFile(output, `releases=${JSON.stringify(releases)}\n`);
}

async function runCheck({ context, base }: { context: Context; base: string | undefined }) {
  if (!base) {
    throw new Error('check needs --base <ref>, such as --base origin/main');
  }
  const problems = await check({ context, base });
  for (const problem of problems) {
    context.log(problem);
  }
  if (problems.length > 0) {
    return EXIT.failed;
  }
  context.log('Every changed package lists what changed.');
  return EXIT.ok;
}

async function dispatch({
  command,
  context,
  options,
}: {
  command: string | undefined;
  context: Context;
  options: MainOptions;
}): Promise<boolean> {
  if (command === 'draft') {
    await draft(context);
    return true;
  }
  if (command === 'publish') {
    await publish(context);
    return true;
  }
  if (command !== 'cut') {
    return false;
  }
  const cuts = await cut({ ...context, date: options.date });
  const output = options.env['GITHUB_OUTPUT'];
  if (output && !context.dryRun) {
    await toGitHubOutput({ output, cuts });
  }
  return true;
}

export async function main(options: MainOptions): Promise<number> {
  const { argv, root, run, log } = options;
  try {
    const { positionals, values } = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: {
        package: { type: 'string' },
        'dry-run': { type: 'boolean', default: false },
        otp: { type: 'string' },
        base: { type: 'string' },
      },
    });
    const context: Context = {
      root,
      run,
      log,
      dryRun: values['dry-run'],
      packageName: values.package,
      otp: values.otp,
    };
    if (positionals.length === 1 && positionals[0] === 'check') {
      return await runCheck({ context, base: values.base });
    }
    const known =
      positionals.length === 1 && (await dispatch({ command: positionals[0], context, options }));
    if (!known) {
      log(USAGE);
      return 1;
    }
    return 0;
  } catch (error) {
    log(error instanceof Error ? error.message : String(error));
    return 1;
  }
}
