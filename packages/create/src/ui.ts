import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';

import { cancel, confirm, intro, note, outro, select, spinner, text } from '@clack/prompts';
import chalk from 'chalk';

import { PROFILES } from '@helderberto/standards';

import type { Ui } from './main.ts';

// clack answers a cancelled prompt with a symbol.
function orNull<T>(value: T | symbol): Exclude<T, symbol> | null {
  return typeof value === 'symbol' ? null : (value as Exclude<T, symbol>);
}

function nameProblem({ cwd, value }: { cwd: string; value: string | undefined }) {
  if (!value) {
    return 'Give the project a name';
  }
  return existsSync(join(cwd, basename(value))) ? `${basename(value)} already exists` : undefined;
}

export function clackUi(cwd: string): Ui {
  return {
    intro: () => {
      intro(chalk.bgCyan.black.bold(' @helderberto/create '));
    },
    pickProfile: async () =>
      orNull(
        await select({
          message: 'What are you building?',
          options: Object.entries(PROFILES).map(([value, profile]) => ({
            value,
            label: chalk.bold(value),
            hint: profile.summary,
          })),
        }),
      ),
    askName: async () =>
      orNull(
        await text({
          message: 'Project name',
          placeholder: 'my-app, @scope/my-lib or a Go module path',
          validate: (value) => nameProblem({ cwd, value }),
        }),
      ),
    confirmRelease: async () =>
      orNull(
        await confirm({
          message: 'Add a release workflow? It cuts the changelog, tags and publishes to npm.',
          initialValue: false,
        }),
      ),
    confirmSetup: async () =>
      orNull(await confirm({ message: 'Run git init and install dependencies now?' })),
    step: async (label, work) => {
      const progress = spinner();
      progress.start(label);
      try {
        const result = await work();
        progress.stop(chalk.green(label));
        return result;
      } catch (error) {
        progress.error(chalk.red(label));
        throw error;
      }
    },
    done: (lines) => {
      note(lines.map((line) => chalk.cyan(line)).join('\n'), 'Next steps');
      outro(chalk.green('Happy building!'));
    },
    fail: (message) => {
      cancel(chalk.red(message));
    },
  };
}
