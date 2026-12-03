import type { Run } from './runner.ts';

export interface Context {
  readonly root: string;
  readonly run: Run;
  readonly log: (line: string) => void;
  readonly dryRun: boolean;
  readonly packageName?: string;
  readonly otp?: string;
}
