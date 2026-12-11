# node-app serves a versioned oRPC contract inside an Express shell

The `node-app` template runs Express 5, the framework with the most use and the one most familiar to us and to agents. Express only carries the shell: helmet, the request logger, health, 404 and the error handler. A contract per version, `contract/v1`, declares each route with Zod schemas. oRPC routes and validates requests from it and generates its OpenAPI document. Breaking changes ship as a new version beside the old one. This is corpore's API, slimmed down ([corpore ADR 0066](https://github.com/helderberto/corpore/blob/main/docs/adr/0066-the-api-stays-on-express.md)).

Considered: Fastify, which builds in more of what `agents/node-service.md` asks for but is used less; Hono, which fits edge runtimes we don't deploy to; and hand-written OpenAPI, which drifts from the code.
