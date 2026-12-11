import type { ErrorRequestHandler } from 'express';

export const INTERNAL_ERROR_BODY = { error: 'internal_error' } as const;

const STATUS_SERVER_ERROR = 500;

// eslint-disable-next-line helderberto/max-params, @typescript-eslint/no-unused-vars -- Express spots an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  req.log.error({ err: error });
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.status(STATUS_SERVER_ERROR).json(INTERNAL_ERROR_BODY);
};
