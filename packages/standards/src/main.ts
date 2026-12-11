import { basename } from 'node:path';

import { create, nextSteps } from './create.ts';
import { PACKAGE_MANAGERS, isPackageManager } from './manager.ts';
import type { PackageManager } from './manager.ts';
import { drift, sync } from './owned.ts';
import { PROFILES } from './profiles.ts';

const PM_FLAG = '--pm';
const DEFAULT_MANAGER: PackageManager = 'pnpm';
const CREATE_ARGS = 2;
const CREATE_ARGS_WITH_PM = 4;

export const EXIT = { ok: 0, drift: 1, error: 1, usage: 2 } as const;

const USAGE = [
  'Usage: standards <command>',
  `  create <profile> <name> [--pm pnpm|npm]  start a project; profiles: ${Object.keys(PROFILES).join(', ')}`,
  '  profiles                 what each profile is for, to pick one',
  '  sync                     write the shared files',
  '  check                    fail when a shared file differs',
];

interface MainOptions {
  readonly argv: readonly string[];
  readonly root: string;
  readonly log: (line: string) => void;
}

function managerOf(flags: readonly string[]): PackageManager {
  const value = flags[flags.indexOf(PM_FLAG) + 1] ?? DEFAULT_MANAGER;
  if (!isPackageManager(value)) {
    throw new Error(
      `${value}: unknown package manager, pick one of ${PACKAGE_MANAGERS.join(', ')}`,
    );
  }
  return value;
}

async function runCreate({ root, log, args }: MainOptions & { args: readonly string[] }) {
  const [profile = '', name = '', ...flags] = args;
  const pm = flags.includes(PM_FLAG) ? managerOf(flags) : DEFAULT_MANAGER;
  await create({ cwd: root, profile, name, pm });
  const folder = basename(name);
  for (const line of [`Created ${folder}`, `cd ${folder}`, ...nextSteps({ profile, pm })]) {
    log(line);
  }
  return EXIT.ok;
}

async function runCheck({ root, log }: MainOptions) {
  const drifted = await drift(root);
  for (const name of drifted) {
    log(`drifted ${name}`);
  }
  if (drifted.length === 0) {
    return EXIT.ok;
  }
  log('Run `standards sync` to fix.');
  return EXIT.drift;
}

async function runSync({ root, log }: MainOptions) {
  for (const name of await sync(root)) {
    log(`wrote ${name}`);
  }
  return EXIT.ok;
}

function runProfiles({ log }: MainOptions) {
  for (const [name, profile] of Object.entries(PROFILES)) {
    log(`${name}: ${profile.summary}`);
    log(`  pick when: ${profile.pickWhen}`);
    log(`  not for:   ${profile.notFor}`);
    log(`  stack:     ${profile.stack.join(', ')}`);
  }
  return EXIT.ok;
}

async function dispatch(options: MainOptions): Promise<number | null> {
  const [command, ...rest] = options.argv;
  const withPm = rest.length === CREATE_ARGS_WITH_PM && rest[2] === PM_FLAG;
  if (command === 'create' && (rest.length === CREATE_ARGS || withPm)) {
    return runCreate({ ...options, args: rest });
  }
  if (rest.length > 0) {
    return null;
  }
  if (command === 'check') {
    return runCheck(options);
  }
  if (command === 'sync') {
    return runSync(options);
  }
  if (command === 'profiles') {
    return runProfiles(options);
  }
  return null;
}

export async function main(options: MainOptions): Promise<number> {
  try {
    const code = await dispatch(options);
    if (code === null) {
      USAGE.forEach((line) => options.log(line));
      return EXIT.usage;
    }
    return code;
  } catch (error) {
    options.log(error instanceof Error ? error.message : String(error));
    return EXIT.error;
  }
}
