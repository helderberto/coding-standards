import { basename } from 'node:path';

import { create } from './create.ts';
import { drift, sync } from './owned.ts';
import { PROFILES } from './profiles.ts';

export const EXIT = { ok: 0, drift: 1, error: 1, usage: 2 } as const;

const USAGE = [
  'Usage: standards <command>',
  `  create <profile> <name>  start a project; profiles: ${Object.keys(PROFILES).join(', ')}`,
  '  profiles                 what each profile is for, to pick one',
  '  sync                     write the shared files',
  '  check                    fail when a shared file differs',
];

interface MainOptions {
  readonly argv: readonly string[];
  readonly root: string;
  readonly log: (line: string) => void;
}

async function runCreate({
  root,
  log,
  profile,
  name,
}: MainOptions & { profile: string; name: string }) {
  await create({ cwd: root, profile, name });
  const folder = basename(name);
  for (const line of [
    `Created ${folder}`,
    `cd ${folder}`,
    ...(PROFILES[profile]?.nextSteps ?? []),
  ]) {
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
  if (command === 'create' && rest.length === 2) {
    const [profile = '', name = ''] = rest;
    return runCreate({ ...options, profile, name });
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
