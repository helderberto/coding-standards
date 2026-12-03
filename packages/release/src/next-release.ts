import { bumpOf, bumpVersion } from './bump-version.ts';
import { BREAKING_MARK, MISSING_UNRELEASED } from './constants.ts';
import type { Release } from './types.ts';

const UNRELEASED = /## \[Unreleased\]\n([\s\S]*?)(?=\n## \[|\n\[unreleased\]:)/i;
const UNRELEASED_LINK = /^\[(unreleased)\]: (\S+?)\/(?:commits|compare)\/\S+$/im;
const RELEASED = /^## \[\d+\.\d+\.\d+\]/m;

type TagOf = (version: string) => string;

export function sectionsWithEntries(body: string): string[] {
  return body
    .split(/^### /m)
    .slice(1)
    .filter((section) => /^- /m.test(section))
    .map((section) => (section.split('\n')[0] ?? '').trim());
}

function releaseLink({
  repo,
  previous,
  next,
  tagOf,
}: {
  repo: string;
  previous: string | null;
  next: string;
  tagOf: TagOf;
}): string {
  if (previous === null) {
    return `${repo}/releases/tag/${encodeURIComponent(tagOf(next))}`;
  }
  return `${repo}/compare/${tagOf(previous)}...${tagOf(next)}`;
}

export function nextRelease({
  changelog,
  current,
  date,
  tagOf,
}: {
  changelog: string;
  current: string;
  date: string;
  tagOf: TagOf;
}): Release | null {
  const unreleased = UNRELEASED.exec(changelog);
  const link = UNRELEASED_LINK.exec(changelog);
  if (!unreleased || !link) {
    throw new Error(MISSING_UNRELEASED);
  }
  const body = (unreleased[1] ?? '').trim();
  const bump = bumpOf({
    sections: sectionsWithEntries(body),
    breaking: body.includes(BREAKING_MARK),
  });
  if (bump === null) {
    return null;
  }
  const version = bumpVersion({ current, bump });
  const [, label, repo = ''] = link;
  const previous = RELEASED.test(changelog) ? current : null;
  const links =
    `[${label}]: ${repo}/compare/${tagOf(version)}...HEAD\n` +
    `[${version}]: ${releaseLink({ repo, previous, next: version, tagOf })}`;
  return {
    version,
    notes: body,
    changelog: changelog
      .replace(unreleased[0], `## [Unreleased]\n\n## [${version}] - ${date}\n\n${body}\n`)
      .replace(link[0], links),
  };
}
