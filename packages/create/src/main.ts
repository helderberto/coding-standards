import { basename, join } from 'node:path';

import { PROFILES, create, nextSteps } from '@helderberto/standards';
import type { CreateOptions, PackageManager } from '@helderberto/standards';

export interface Command {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string;
}

export interface Ui {
  intro(): void;
  pickProfile(): Promise<string | null>;
  askName(): Promise<string | null>;
  pickManager(): Promise<PackageManager | null>;
  askDescription(): Promise<string | null>;
  askRepository(): Promise<string | null>;
  confirmRelease(): Promise<boolean | null>;
  confirmSetup(): Promise<boolean | null>;
  step<T>(label: string, work: () => Promise<T>): Promise<T>;
  done(lines: readonly string[]): void;
  fail(message: string): void;
}

interface MainOptions {
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly ui: Ui;
  readonly exec: (command: Command) => Promise<void>;
}

const EXIT = { ok: 0, failed: 1 } as const;
const NODE_TEMPLATE = 'node';

type NodeDetails = Pick<CreateOptions, 'pm' | 'description' | 'repository'>;

class Cancelled extends Error {
  constructor() {
    super('Cancelled');
  }
}

function answered<T>(value: T | null): T {
  if (value === null) {
    throw new Cancelled();
  }
  return value;
}

async function setUp({
  steps,
  dir,
  options,
}: {
  steps: readonly string[];
  dir: string;
  options: MainOptions;
}) {
  for (const step of steps) {
    const [command = '', ...args] = step.split(' ');
    await options.ui.step(step, () => options.exec({ command, args, cwd: dir }));
  }
}

// Empty answers leave a field out.
async function nodeDetails(ui: Ui): Promise<NodeDetails> {
  const pm = answered(await ui.pickManager());
  const description = answered(await ui.askDescription()) || undefined;
  const repository = answered(await ui.askRepository()) || undefined;
  return { pm, ...(description && { description }), ...(repository && { repository }) };
}

async function run(options: MainOptions): Promise<number> {
  const { argv, cwd, ui } = options;
  const [profileArg, nameArg] = argv;
  const profile = profileArg ?? answered(await ui.pickProfile());
  const name = nameArg ?? answered(await ui.askName());
  const folder = basename(name);
  const details = PROFILES[profile]?.templates.includes(NODE_TEMPLATE) ? await nodeDetails(ui) : {};
  const release = PROFILES[profile]?.release ? answered(await ui.confirmRelease()) : false;
  const dir = await ui.step(`Creating ${folder} from ${profile}`, () =>
    create({ cwd, profile, name, release, ...details }),
  );
  const steps = nextSteps({ profile, pm: details.pm });
  const setup = answered(await ui.confirmSetup());
  if (setup) {
    await setUp({ steps, dir: join(cwd, folder), options });
  }
  ui.done([`cd ${basename(dir)}`, ...(setup ? [] : steps)]);
  return EXIT.ok;
}

export async function main(options: MainOptions): Promise<number> {
  options.ui.intro();
  try {
    return await run(options);
  } catch (error) {
    options.ui.fail(error instanceof Error ? error.message : String(error));
    return EXIT.failed;
  }
}
