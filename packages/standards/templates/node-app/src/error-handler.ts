import type { ErrorRequestHandler } from 'express';

export const INTERNAL_ERROR_BODY = { error: 'internal_error' } as const;

const STATUS = { clientError: 400, serverError: 500 } as const;

// Body parsing sets a 4xx status, such as 400 for bad JSON or 413 for a body over the limit.
function clientStatusOf(error: unknown): number | null {
  const status: unknown = Object(error).status;
  const isClientError =
    typeof status === 'number' && status >= STATUS.clientError && status < STATUS.serverError;
  return isClientError ? status : null;
}

// eslint-disable-next-line helderberto/max-params, @typescript-eslint/no-unused-vars -- Express spots an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const clientStatus = clientStatusOf(error);
  if (clientStatus !== null) {
    res.status(clientStatus).json({ error: 'bad_request' });
    return;
  }
  req.log.error({ err: error });
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.status(STATUS.serverError).json(INTERNAL_ERROR_BODY);
};
