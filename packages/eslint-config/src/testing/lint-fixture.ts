import { ESLint, type Linter } from 'eslint';
import { fileURLToPath } from 'node:url';

const FIXTURES_DIR = fileURLToPath(new URL('../../fixtures', import.meta.url));

export const createLinter = (preset: Linter.Config[]) =>
  new ESLint({ cwd: FIXTURES_DIR, overrideConfigFile: true, overrideConfig: preset });

export const ruleIdsFor = async ({ linter, file }: { linter: ESLint; file: string }) => {
  const [result] = await linter.lintFiles([file]);

  return result?.messages.map((message) => message.ruleId) ?? [];
};
