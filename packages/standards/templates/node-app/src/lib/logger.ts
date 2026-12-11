import { randomUUID } from 'node:crypto';

import { pino } from 'pino';
import type { DestinationStream, Logger } from 'pino';
import { pinoHttp } from 'pino-http';

const STATUS_ERROR = 500;
const STATUS_CLIENT_ERROR = 400;

export type { Logger };

interface LoggerOptions {
  readonly level?: string;
  readonly destination?: DestinationStream;
}

export function createLogger({ level, destination }: LoggerOptions = {}): Logger {
  return pino({ ...(level && { level }) }, destination);
}

export function requestLogger(logger: Logger) {
  return pinoHttp({
    logger,
    quietReqLogger: true,
    customAttributeKeys: { reqId: 'requestId' },
    customLogLevel: (_req, res, error) => {
      if (error || res.statusCode >= STATUS_ERROR) {
        return 'error';
      }
      return res.statusCode >= STATUS_CLIENT_ERROR ? 'warn' : 'info';
    },
    // Only the method and path: headers and the query string can carry secrets.
    serializers: {
      req: ({ method, url }: { method: string; url: string }) => ({
        method,
        url: url.split('?')[0],
      }),
      res: ({ statusCode }: { statusCode: number }) => ({ statusCode }),
    },
    genReqId: (_req, res) => {
      const requestId = randomUUID();
      res.setHeader('x-request-id', requestId);
      return requestId;
    },
  });
}
