import { createLogger } from '#/lib/logger.ts';
import { createShutdown } from '#/lib/shutdown.ts';

const logger = createLogger({ destination: { write: () => undefined } });
const TIMEOUT_MS = 10;

describe('createShutdown', () => {
  it('exits with 0 once the server has closed', async () => {
    const server = { close: (callback: () => void) => callback() };

    expect(await createShutdown({ server, logger, timeoutMs: TIMEOUT_MS })('SIGTERM')).toBe(0);
  });

  it('exits with 1 when the server does not close in time', async () => {
    const server = { close: () => undefined };

    expect(await createShutdown({ server, logger, timeoutMs: TIMEOUT_MS })('SIGTERM')).toBe(1);
  });

  it('shuts down once, however many signals arrive', async () => {
    const close = vi.fn((callback: () => void) => callback());
    const shutDown = createShutdown({ server: { close }, logger, timeoutMs: TIMEOUT_MS });

    await Promise.all([shutDown('SIGTERM'), shutDown('SIGINT')]);

    expect(close).toHaveBeenCalledOnce();
  });
});
