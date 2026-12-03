import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export interface Command {
  readonly cmd: string;
  readonly args: readonly string[];
  readonly cwd: string;
}

export type Run = (command: Command) => Promise<string>;

const execFileAsync = promisify(execFile);

export const run: Run = async ({ cmd, args, cwd }) => {
  const { stdout } = await execFileAsync(cmd, [...args], { cwd, maxBuffer: 64 * 1024 * 1024 });
  return stdout;
};
