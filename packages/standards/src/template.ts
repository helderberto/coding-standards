import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { TEMPLATES_DIR, dotName } from './paths.ts';

// `\w+` skips GitHub's `${{ github.ref }}`, which has spaces.
const PLACEHOLDER = /\{\{(\w+)\}\}/g;
// A line that is only a placeholder, or a YAML comment holding one, so the template stays valid YAML.
const PLACEHOLDER_LINE = /^(\s*)(?:#\s*)?\{\{(\w+)\}\}\s*$/;

export type Vars = Readonly<Record<string, string>>;

// A placeholder line becomes its value at the same indent, or goes away when the value is empty.
function fillLine({ line, vars }: { line: string; vars: Vars }): string[] {
  const whole = PLACEHOLDER_LINE.exec(line);
  if (whole) {
    const [, indent = '', key = ''] = whole;
    const value = vars[key];
    if (value !== undefined) {
      return value === '' ? [] : [`${indent}${value}`];
    }
  }
  return [line.replace(PLACEHOLDER, (match, key: string) => vars[key] ?? match)];
}

export function fill({ content, vars }: { content: string; vars: Vars }): string {
  return content
    .split('\n')
    .flatMap((line) => fillLine({ line, vars }))
    .join('\n');
}

export async function copyTemplate({
  template,
  dir,
  vars,
}: {
  template: string;
  dir: string;
  vars: Vars;
}) {
  const source = join(TEMPLATES_DIR, template);
  const entries = await readdir(source, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  await Promise.all(
    files.map(async (entry) => {
      const from = join(entry.parentPath, entry.name);
      const relative = from
        .slice(source.length + 1)
        .split('/')
        .map(dotName)
        .join('/');
      const to = join(dir, relative);
      await mkdir(dirname(to), { recursive: true });
      await writeFile(to, fill({ content: await readFile(from, 'utf8'), vars }));
    }),
  );
}
