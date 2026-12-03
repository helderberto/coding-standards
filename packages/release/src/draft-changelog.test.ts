import { describe, expect, it } from 'vitest';

import { draftChangelog, newChangelog } from './draft-changelog.ts';

const REPO = 'https://github.com/me/tool';
const LINK = `[unreleased]: ${REPO}/commits/main\n`;
const RELEASED = '## [0.1.0] - 2026-12-03\n\n### Added\n\n- Old.\n\n';

describe('draftChangelog', () => {
  it('writes entries under Unreleased in Keep a Changelog order', () => {
    const changelog = `# Changelog\n\n## [Unreleased]\n\n${RELEASED}${LINK}`;

    const drafted = draftChangelog({
      changelog,
      entries: [
        { section: 'Fixed', line: '- a crash' },
        { section: 'Added', line: '- a flag' },
        { section: 'Added', line: '- a command' },
      ],
    });

    expect(drafted).toBe(
      '# Changelog\n\n## [Unreleased]\n\n### Added\n\n- a flag\n- a command\n\n' +
        `### Fixed\n\n- a crash\n\n${RELEASED}${LINK}`,
    );
  });

  it('keeps hand-written entries and skips ones already there', () => {
    const changelog = `## [Unreleased]\n\nIntro.\n\n### Fixed\n\n- Rewritten by hand,\n  over two lines.\n- a crash\n\n${LINK}`;

    const drafted = draftChangelog({
      changelog,
      entries: [
        { section: 'Fixed', line: '- a crash' },
        { section: 'Added', line: '- a flag' },
      ],
    });

    expect(drafted).toBe(
      '## [Unreleased]\n\nIntro.\n\n### Added\n\n- a flag\n\n' +
        `### Fixed\n\n- Rewritten by hand,\n  over two lines.\n- a crash\n\n${LINK}`,
    );
  });

  it('refuses a changelog without an Unreleased section', () => {
    expect(() => draftChangelog({ changelog: '# Changelog\n', entries: [] })).toThrow(
      'CHANGELOG.md needs a ## [Unreleased] section',
    );
  });
});

describe('newChangelog', () => {
  it('starts a Keep a Changelog file linked to the repo', () => {
    expect(newChangelog({ name: 'tool', repo: REPO })).toBe(
      '# Changelog\n\nAll notable changes to tool are documented in this file.\n\n' +
        'The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),\n' +
        'and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).\n\n' +
        `## [Unreleased]\n\n${LINK}`,
    );
  });
});
