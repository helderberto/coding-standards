import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';

import { cancel, confirm, intro, note, outro, select, spinner, text } from '@clack/prompts';
import chalk from 'chalk';

import { PACKAGE_MANAGERS, PROFILES } from '@helderberto/standards';
import type { PackageManager } from '@helderberto/standards';

import type { Ui } from './main.ts';

const OWNER_REPO = /^[\w.-]+\/[\w.-]+$/;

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
    pickManager: async () =>
      orNull(
        await select<PackageManager>({
          message: 'Package manager',
          options: PACKAGE_MANAGERS.map((manager) => ({ value: manager, label: manager })),
        }),
      ),
    askDescription: async () =>
      orNull(
        await text({ message: 'Description', placeholder: 'One line on what it does (optional)' }),
      ),
    askRepository: async () =>
      orNull(
        await text({
          message: 'GitHub repository',
          placeholder: 'owner/repo (optional, needed to release)',
          validate: (value) =>
            !value || OWNER_REPO.test(value) ? undefined : 'Write it as owner/repo',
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
