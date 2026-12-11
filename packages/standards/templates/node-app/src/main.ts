import { createApp } from '#/app.ts';
import { parseEnv } from '#/config/env.ts';
import { createLogger } from '#/lib/logger.ts';
import { createShutdown } from '#/lib/shutdown.ts';

const REQUEST_TIMEOUT_MS = 30_000;
// Longer than the 60 s idle timeout most load balancers use, so they never reuse a socket Node just closed.
const KEEP_ALIVE_TIMEOUT_MS = 65_000;
const HEADERS_TIMEOUT_MS = 66_000;

const env = parseEnv(process.env);
const logger = createLogger({ level: env.LOG_LEVEL });

// Log a crash as JSON so it reaches the log search, then exit: the process may be in a broken state.
function crash(error: unknown) {
  logger.fatal({ err: error }, 'crashed');
  process.exit(1);
}
process.on('uncaughtException', crash);
process.on('unhandledRejection', crash);

const server = createApp({ logger }).listen(env.PORT, (error) => {
  if (error) {
    logger.error({ err: error }, 'failed to listen');
    process.exit(1);
  }
  logger.info(`listening on port ${env.PORT}`);
});
server.requestTimeout = REQUEST_TIMEOUT_MS;
server.keepAliveTimeout = KEEP_ALIVE_TIMEOUT_MS;
server.headersTimeout = HEADERS_TIMEOUT_MS;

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
