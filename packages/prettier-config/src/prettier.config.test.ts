import { format } from 'prettier';
import { describe, expect, it } from 'vitest';

import { config } from './prettier.config.ts';

const formatTs = (source: string) => format(source, { ...config, parser: 'typescript' });

describe('prettier config', () => {
  it('ends statements with semicolons', async () => {
    expect(await formatTs('const a = 1\n')).toBe('const a = 1;\n');
  });

  it('uses single quotes', async () => {
    expect(await formatTs('const a = "b";\n')).toBe("const a = 'b';\n");
  });

  it('keeps double quotes in JSX', async () => {
    expect(await formatTs('const a = <div className="b" />;\n')).toBe(
      'const a = <div className="b" />;\n',
    );
  });

  it('wraps lines past 100 characters', async () => {
    const fits = `const a = ['${'x'.repeat(85)}'];\n`;
    const wraps = `const a = ['${'x'.repeat(86)}'];\n`;

    expect(await formatTs(fits)).toBe(fits);
    expect(await formatTs(wraps)).toBe(`const a = [\n  '${'x'.repeat(86)}',\n];\n`);
  });
});
