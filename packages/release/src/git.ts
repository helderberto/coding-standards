import type { Run } from './runner.ts';

interface GitOptions {
  readonly run: Run;
  readonly cwd: string;
}

export interface RawCommit {
  readonly subject: string;
  readonly body: string;
}

const FIELD = '\x1f';
const RECORD = '\x1e';

function git({ run, cwd }: GitOptions, args: readonly string[]): Promise<string> {
  return run({ cmd: 'git', args, cwd });
}

export async function tagExists({
  tag,
  ...options
}: GitOptions & { tag: string }): Promise<boolean> {
  const tags = await git(options, ['tag', '--list', tag]);
  return tags.split('\n').includes(tag);
}

export async function commitsSince({
  from,
  path,
  ...options
}: GitOptions & { from: string | null; path: string }): Promise<RawCommit[]> {
  const range = from === null ? [] : [`${from}..HEAD`];
  const log = await git(options, ['log', '--format=%s%x1f%b%x1e', ...range, '--', path]);
  return log
    .split(RECORD)
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [subject = '', body = ''] = record.split(FIELD);
      return { subject: subject.trim(), body: body.trim() };
    });
}

export async function commitRelease({
  files,
  tag,
  ...options
}: GitOptions & { files: readonly string[]; tag: string }): Promise<void> {
  await git(options, ['add', '--', ...files]);
  await git(options, ['commit', '--message', `chore(release): ${tag}`]);
  await git(options, ['tag', tag]);
}
