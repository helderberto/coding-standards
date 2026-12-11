import { createLogger } from '#/lib/logger.ts';

describe('createLogger', () => {
  it('drops lines below its level', () => {
    const lines: string[] = [];
    const logger = createLogger({
      level: 'warn',
      destination: { write: (line) => lines.push(line) },
    });

    logger.info('hidden');
    logger.warn('shown');

    expect(lines.map((line) => JSON.parse(line).msg)).toEqual(['shown']);
  });
});
