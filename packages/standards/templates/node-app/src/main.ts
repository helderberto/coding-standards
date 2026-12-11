import { createApp } from '#/server.ts';

const DEFAULT_PORT = 3000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = createApp();
server.listen(Number(process.env['PORT'] ?? DEFAULT_PORT));

process.once('SIGTERM', () => {
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  server.close(() => process.exit(0));
});
