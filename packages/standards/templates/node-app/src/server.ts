import { createServer } from 'node:http';
import type { Server } from 'node:http';

export const HEALTH_PATH = '/health';

const STATUS = { ok: 200, notFound: 404 } as const;

export function createApp(): Server {
  return createServer((request, response) => {
    if (request.method === 'GET' && request.url === HEALTH_PATH) {
      response.writeHead(STATUS.ok, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ status: 'ok' }));
      return;
    }
    response.writeHead(STATUS.notFound).end();
  });
}
