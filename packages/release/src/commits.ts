import { BREAKING_MARK, COMMIT_SECTIONS } from './constants.ts';

const SUBJECT = /^(\w+)(?:\([^)]*\))?(!)?: (.+)$/;
const BREAKING_FOOTER = /^BREAKING[ -]CHANGE: /m;
const BREAKING_SECTION = 'Changed';
const UNTYPED_SECTION = 'Changed';
const MERGE = /^Merge /;

export interface Commit {
  readonly type: string;
  readonly breaking: boolean;
  readonly description: string;
}

export interface Entry {
  readonly section: string;
  readonly line: string;
}

function isCommitType(type: string): type is keyof typeof COMMIT_SECTIONS {
  return Object.hasOwn(COMMIT_SECTIONS, type);
}

export function parseCommit({ subject, body }: { subject: string; body: string }): Commit | null {
  if (MERGE.test(subject)) {
    return null;
  }
  const match = SUBJECT.exec(subject);
  if (!match) {
    return { type: '', breaking: BREAKING_FOOTER.test(body), description: subject };
  }
  const [, type = '', bang, description = ''] = match;
  return { type, breaking: bang === '!' || BREAKING_FOOTER.test(body), description };
}

export function entryOf({ type, breaking, description }: Commit): Entry | null {
  const section = isCommitType(type) ? COMMIT_SECTIONS[type] : type === '' ? UNTYPED_SECTION : null;
  if (breaking) {
    return { section: section ?? BREAKING_SECTION, line: `- ${BREAKING_MARK} ${description}` };
  }
  return section === null ? null : { section, line: `- ${description}` };
}
