export const BUMPS = ['major', 'minor', 'patch'] as const;

export const SECTION_BUMPS = {
  Removed: 'major',
  Added: 'minor',
  Changed: 'minor',
  Deprecated: 'minor',
  Fixed: 'patch',
  Security: 'patch',
} as const;

export const SECTIONS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];

export const UNRELEASED = /## \[Unreleased\]\n([\s\S]*?)(?=\n## \[|\n\[unreleased\]:)/i;

export const COMMIT_SECTIONS = {
  feat: 'Added',
  fix: 'Fixed',
  perf: 'Changed',
  revert: 'Changed',
} as const;

export const BREAKING_MARK = '**Breaking:**';

export const MISSING_UNRELEASED =
  'CHANGELOG.md needs a ## [Unreleased] section and an [unreleased]: link';

export const PACKAGE_MANAGERS = {
  npm: 'npm',
  pnpm: 'pnpm',
} as const;
