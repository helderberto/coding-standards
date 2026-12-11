import { Router } from 'express';
import request from 'supertest';

import { HEALTH_PATH, NOT_FOUND_BODY, createApp } from '#/app.ts';
import { INTERNAL_ERROR_BODY } from '#/lib/error-handler.ts';
import { createLogger } from '#/lib/logger.ts';

function appWith(routes?: Router) {
  const lines: string[] = [];
  const logger = createLogger({ destination: { write: (line: string) => lines.push(line) } });
  return { app: createApp({ logger, routes }), lines };
}

describe('createApp', () => {
  it('answers the health check', async () => {
    const response = await request(appWith().app).get(HEALTH_PATH);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('logs each request as JSON, with the request ID it sends back', async () => {
    const { app, lines } = appWith();

    const response = await request(app).get(`${HEALTH_PATH}?token=secret`);

    expect(JSON.parse(lines.at(-1) ?? '{}')).toMatchObject({
      requestId: response.headers['x-request-id'],
      req: { method: 'GET', url: HEALTH_PATH },
      res: { statusCode: 200 },
    });
  });

  it('answers 404 for an unknown route', async () => {
    const response = await request(appWith().app).get('/unknown');

    expect(response.status).toBe(404);
    expect(response.body).toEqual(NOT_FOUND_BODY);
  });

  it('answers a versioned API route from the contract', async () => {
    const response = await request(appWith().app).get('/v1/greetings/Ada');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, Ada' });
  });

  it('answers 400 when the input breaks the contract', async () => {
    const response = await request(appWith().app).get(`/v1/greetings/${'a'.repeat(101)}`);

    expect(response.status).toBe(400);
  });

  it('serves the OpenAPI document of each version', async () => {
    const response = await request(appWith().app).get('/v1/openapi.json');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      openapi: expect.stringMatching(/^3\./),
      info: { version: 'v1' },
      paths: { '/greetings/{name}': { get: expect.any(Object) } },
    });
  });

  it('hides a thrown error from the response and logs it', async () => {
    const routes = Router().get('/boom', () => {
      throw new Error('database password is hunter2');
    });
    const { app, lines } = appWith(routes);

    const response = await request(app).get('/boom');

    expect(response.status).toBe(500);
    expect(response.body).toEqual(INTERNAL_ERROR_BODY);
    expect(lines.some((line) => line.includes('"level":50'))).toBe(true);
  });
});
