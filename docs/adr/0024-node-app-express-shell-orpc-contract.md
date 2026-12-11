# node-app serves a versioned oRPC contract inside an Express shell

The `node-app` template runs Express 5, the most used Node framework and the one most familiar to us and to agents. Express only carries the shell: helmet, the request logger, health, 404 and the error handler.

A contract per version, `contract/v1`, declares each route with Zod schemas. oRPC routes and validates requests from it and generates its OpenAPI document. A breaking change ships as a new version beside the old one.

This is corpore's API, slimmed down ([corpore ADR 0066](https://github.com/helderberto/corpore/blob/main/docs/adr/0066-the-api-stays-on-express.md)).

| We go with       | Instead of           | Because                                                                            |
| ---------------- | -------------------- | ---------------------------------------------------------------------------------- |
| Express 5        | Fastify              | Fastify builds in more of what `agents/node-service.md` asks for, but is used less |
| Express 5        | Hono                 | Hono fits edge runtimes we don't deploy to                                         |
| An oRPC contract | Hand-written OpenAPI | A hand-written document drifts from the code                                       |
