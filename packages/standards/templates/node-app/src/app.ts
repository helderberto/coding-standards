import express from 'express';
import type { Router } from 'express';
import helmet from 'helmet';

import { v1 } from '#/http/v1/index.ts';
import { errorHandler } from '#/lib/error-handler.ts';
import { requestLogger } from '#/lib/logger.ts';
import type { Logger } from '#/lib/logger.ts';

export const HEALTH_PATH = '/health';
export const NOT_FOUND_BODY = { error: 'not_found' } as const;

const STATUS_NOT_FOUND = 404;

interface AppOptions {
  readonly logger: Logger;
  readonly routes?: Router | undefined;
}

export function createApp({ logger, routes }: AppOptions) {
  const app = express();
  app.use(helmet());
  app.use(requestLogger(logger));
  app.get(HEALTH_PATH, (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(v1());
  if (routes) {
    app.use(routes);
  }
  app.use((_req, res) => {
    res.status(STATUS_NOT_FOUND).json(NOT_FOUND_BODY);
  });
  app.use(errorHandler);
  return app;
}
