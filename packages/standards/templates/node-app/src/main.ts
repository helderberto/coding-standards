import { createApp } from '#/app.ts';
import { parseEnv } from '#/env.ts';
import { createLogger } from '#/logger.ts';
import { createShutdown } from '#/shutdown.ts';

const REQUEST_TIMEOUT_MS = 30_000;

const env = parseEnv(process.env);
const logger = createLogger();

const server = createApp({ logger }).listen(env.PORT, (error) => {
  if (error) {
    logger.error({ err: error }, 'failed to listen');
    process.exit(1);
  }
  logger.info(`listening on port ${env.PORT}`);
});
server.requestTimeout = REQUEST_TIMEOUT_MS;

const shutDown = createShutdown({ server, logger, timeoutMs: env.SHUTDOWN_TIMEOUT_MS });

async function exitOn(signal: string) {
  process.exit(await shutDown(signal));
}

process.once('SIGTERM', (signal) => {
  void exitOn(signal);
});
process.once('SIGINT', (signal) => {
  void exitOn(signal);
});
