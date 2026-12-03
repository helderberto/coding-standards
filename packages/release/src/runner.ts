import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

export interface Command {
  readonly cmd: string;
  readonly args: readonly string[];
  readonly cwd: string;
  // Shares the terminal, so the command can prompt, as npm does for 2FA.
  readonly interactive?: boolean;
}

export type Run = (command: Command) => Promise<string>;

const execFileAsync = promisify(execFile);

function runInTerminal({ cmd, args, cwd }: Command): Promise<string> {
  return new Promise((resolve, reject) => {
    spawn(cmd, [...args], { cwd, stdio: 'inherit' })
      .on('error', reject)
      .on('exit', (code) => {
        if (code === 0) {
          resolve('');
        } else {
          reject(new Error(`${cmd} ${args.join(' ')} exited with ${code}`));
        }
      });
  });
}

export const run: Run = async (command) => {
  if (command.interactive === true) {
    return runInTerminal(command);
  }
  const { cmd, args, cwd } = command;
  const { stdout } = await execFileAsync(cmd, [...args], { cwd, maxBuffer: 64 * 1024 * 1024 });
  return stdout;
};
