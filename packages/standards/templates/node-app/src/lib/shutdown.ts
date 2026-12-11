import { setTimeout as delay } from 'node:timers/promises';

import type { Logger } from '#/lib/logger.ts';

const EXIT = { ok: 0, failed: 1 } as const;

interface ShutdownOptions {
  readonly server: { close(callback: () => void): unknown };
  readonly logger: Logger;
  readonly timeoutMs: number;
}

async function shutDown({ signal, options }: { signal: string; options: ShutdownOptions }) {
  const { server, logger, timeoutMs } = options;
  logger.info(`${signal} received, shutting down`);
  const closed = new Promise<number>((resolve) => {
    server.close(() => resolve(EXIT.ok));
  });
  // An open request would otherwise keep the process alive forever.
  const timeout = new AbortController();
  const timedOut = delay(timeoutMs, EXIT.failed, { signal: timeout.signal }).then(
    (exitCode) => {
      logger.error('shutdown timed out');
      return exitCode;
    },
    () => EXIT.ok,
  );
  const exitCode = await Promise.race([closed, timedOut]);
  timeout.abort();
  return exitCode;
}

export function createShutdown(options: ShutdownOptions) {
  const running: { exitCode?: Promise<number> } = {};
  return (signal: string) => (running.exitCode ??= shutDown({ signal, options }));
}
