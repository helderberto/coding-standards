import lint from '@commitlint/lint';
import load from '@commitlint/load';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const configPath = fileURLToPath(new URL('./index.ts', import.meta.url));

const lintMessage = async (message: string) => {
  const { rules, parserPreset } = await load({ extends: [configPath] });
  return lint(message, rules, { parserOpts: parserPreset?.parserOpts ?? {} });
};

describe('commitlint config', () => {
  it.each([
    'feat: add option',
    'fix(commitlint-config): handle empty scope',
    'feat!: drop node 20',
    'refactor: split loader\n\nBREAKING CHANGE: loader takes an options object',
    'docs: explain presets',
    'perf: cache resolved config',
    'revert: feat: add option',
    'build: bump typescript',
    'ci: pin actions to a sha',
    'chore: release',
    'style: format repo',
    'test: cover empty scope',
  ])('accepts %j', async (message) => {
    const { valid, errors } = await lintMessage(message);

    expect(errors).toEqual([]);
    expect(valid).toBe(true);
  });

  it.each([
    ['add option', 'type-empty'],
    ['feature: add option', 'type-enum'],
    ['Feat: add option', 'type-case'],
    ['feat:', 'subject-empty'],
    ['feat: add option.', 'subject-full-stop'],
    ['feat: Add option', 'subject-case'],
    [`feat: ${'x'.repeat(95)}`, 'header-max-length'],
    [`feat: add option\n\n${'x'.repeat(101)}`, 'body-max-line-length'],
  ])('rejects %j with %s', async (message, rule) => {
    const { valid, errors } = await lintMessage(message);

    expect(valid).toBe(false);
    expect(errors.map(({ name }) => name)).toContain(rule);
  });
});
