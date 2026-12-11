import express from 'express';
import type { Router } from 'express';
import helmet from 'helmet';

import { errorHandler } from '#/error-handler.ts';
import { requestLogger } from '#/logger.ts';
import type { Logger } from '#/logger.ts';

export const HEALTH_PATH = '/health';
export const NOT_FOUND_BODY = { error: 'not_found' } as const;

const MAX_BODY = '100kb';
const STATUS_NOT_FOUND = 404;

interface AppOptions {
  readonly logger: Logger;
  readonly routes?: Router | undefined;
}

export function createApp({ logger, routes }: AppOptions) {
  const app = express();
  app.use(helmet());
  app.use(requestLogger(logger));
  app.use(express.json({ limit: MAX_BODY }));
  app.get(HEALTH_PATH, (_req, res) => {
    res.json({ status: 'ok' });
  });
  if (routes) {
    app.use(routes);
  }
  app.use((_req, res) => {
    res.status(STATUS_NOT_FOUND).json(NOT_FOUND_BODY);
  });
  app.use(errorHandler);
  return app;
}
