import type { Entry } from './commits.ts';
import { MISSING_UNRELEASED, SECTIONS, UNRELEASED } from './constants.ts';

interface Section {
  readonly name: string;
  readonly content: string;
}

function parseSections(body: string): { prefix: string; sections: Section[] } {
  const [prefix = '', ...rest] = body.split(/^### /m);
  const sections = rest.map((part) => {
    const [name = '', ...lines] = part.split('\n');
    return { name: name.trim(), content: lines.join('\n').trim() };
  });
  return { prefix: prefix.trim(), sections };
}

function addEntry(sections: readonly Section[], entry: Entry): Section[] {
  const existing = sections.find((section) => section.name === entry.section);
  if (!existing) {
    return [...sections, { name: entry.section, content: entry.line }];
  }
  return sections.map((section) =>
    section === existing
      ? { name: section.name, content: [section.content, entry.line].filter(Boolean).join('\n') }
      : section,
  );
}

function rank(name: string): number {
  const index = SECTIONS.indexOf(name);
  return index === -1 ? SECTIONS.length : index;
}

export function draftChangelog({
  changelog,
  entries,
}: {
  changelog: string;
  entries: readonly Entry[];
}): string {
  const unreleased = UNRELEASED.exec(changelog);
  if (!unreleased) {
    throw new Error(MISSING_UNRELEASED);
  }
  const body = unreleased[1] ?? '';
  const parsed = parseSections(body);
  const sections = entries.reduce<Section[]>(
    (all, entry) =>
      all.some((section) => section.content.split('\n').includes(entry.line))
        ? all
        : addEntry(all, entry),
    parsed.sections,
  );
  const blocks = [
    parsed.prefix,
    ...sections
      .toSorted((a, b) => rank(a.name) - rank(b.name))
      .map(({ name, content }) => [`### ${name}`, content].filter(Boolean).join('\n\n')),
  ].filter(Boolean);
  const drafted = blocks.length === 0 ? '' : `\n${blocks.join('\n\n')}\n`;
  return changelog.replace(unreleased[0], `## [Unreleased]\n${drafted}`);
}

export function newChangelog({ name, repo }: { name: string; repo: string }): string {
  return (
    `# Changelog\n\nAll notable changes to ${name} are documented in this file.\n\n` +
    'The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),\n' +
    'and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).\n\n' +
    `## [Unreleased]\n\n[unreleased]: ${repo}/commits/main\n`
  );
}
