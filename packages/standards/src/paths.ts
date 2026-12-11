import { join } from 'node:path';

const PACKAGE_ROOT = join(import.meta.dirname, '..');

export const FILES_DIR = join(PACKAGE_ROOT, 'files');
export const TEMPLATES_DIR = join(PACKAGE_ROOT, 'templates');
export const AGENTS_DIR = join(PACKAGE_ROOT, 'agents');

// npm pack drops .npmrc and renames .gitignore, so dotfiles ship with `_` in front.
export function dotName(name: string): string {
  return name.startsWith('_') ? `.${name.slice(1)}` : name;
}
