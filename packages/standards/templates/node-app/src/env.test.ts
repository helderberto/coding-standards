import { parseEnv } from '#/env.ts';

describe('parseEnv', () => {
  it('falls back to defaults', () => {
    expect(parseEnv({})).toEqual({ PORT: 3000, SHUTDOWN_TIMEOUT_MS: 10_000 });
  });

  it('reads numbers from strings', () => {
    expect(parseEnv({ PORT: '8080' })).toMatchObject({ PORT: 8080 });
  });

  it('refuses a port that is not a number', () => {
    expect(() => parseEnv({ PORT: 'eighty' })).toThrow();
  });
});
