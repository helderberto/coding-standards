import { parseEnv } from '#/config/env.ts';

describe('parseEnv', () => {
  it('falls back to defaults', () => {
    expect(parseEnv({})).toEqual({ PORT: 3000, SHUTDOWN_TIMEOUT_MS: 10_000, LOG_LEVEL: 'info' });
  });

  it('reads numbers from strings', () => {
    expect(parseEnv({ PORT: '8080' })).toMatchObject({ PORT: 8080 });
  });

  it('refuses a port that is not a number', () => {
    expect(() => parseEnv({ PORT: 'eighty' })).toThrow();
  });

  it('refuses an unknown log level', () => {
    expect(() => parseEnv({ LOG_LEVEL: 'loud' })).toThrow();
  });
});
