import { once } from 'node:events';
import type { AddressInfo } from 'node:net';

import { HEALTH_PATH, createApp } from '#/server.ts';

const server = createApp();
let baseUrl = '';

beforeAll(async () => {
  server.listen(0);
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://localhost:${port}`;
});

afterAll(() => {
  server.close();
});

describe('createApp', () => {
  it('answers the health check', async () => {
    const response = await fetch(`${baseUrl}${HEALTH_PATH}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('answers 404 for an unknown route', async () => {
    const response = await fetch(`${baseUrl}/unknown`);

    expect(response.status).toBe(404);
  });
});
