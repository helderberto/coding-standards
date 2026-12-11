import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import type { Command } from './main.ts';

const run = promisify(execFile);

export async function exec({ command, args, cwd }: Command): Promise<void> {
  await run(command, [...args], { cwd });
}
