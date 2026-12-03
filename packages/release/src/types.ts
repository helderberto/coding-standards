import type { BUMPS, PACKAGE_MANAGERS } from './constants.ts';

export type Bump = (typeof BUMPS)[number];

export type PackageManager = (typeof PACKAGE_MANAGERS)[keyof typeof PACKAGE_MANAGERS];

export interface Release {
  readonly version: string;
  readonly notes: string;
  readonly changelog: string;
}
