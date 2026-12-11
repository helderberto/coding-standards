export const PACKAGE_MANAGERS = ['pnpm', 'npm'] as const;

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const PNPM_VERSION = '12.25.1';

// What templates write in place of {{pm}}, {{run}}, {{install}}, {{exec}} and {{pnpmSetup}}.
export const MANAGER_VARS: Readonly<Record<PackageManager, Readonly<Record<string, string>>>> = {
  pnpm: {
    pm: 'pnpm',
    run: 'pnpm',
    install: 'pnpm install --frozen-lockfile',
    exec: 'pnpm exec',
    pnpmSetup: '- uses: pnpm/action-setup@ea17c68df8912ef543352723c149a84f56e3d413 # v6.1.0',
  },
  npm: { pm: 'npm', run: 'npm run', install: 'npm ci', exec: 'npx', pnpmSetup: '' },
};

export const PACKAGE_MANAGER_FIELD: Readonly<Record<PackageManager, string | undefined>> = {
  pnpm: `pnpm@${PNPM_VERSION}`,
  npm: undefined,
};

export function isPackageManager(value: string): value is PackageManager {
  return PACKAGE_MANAGERS.some((manager) => manager === value);
}
