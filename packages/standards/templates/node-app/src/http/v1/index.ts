import { OpenAPIGenerator } from '@orpc/openapi';
import { OpenAPIHandler } from '@orpc/openapi/node';
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4';
import { Router } from 'express';

import { contract } from '#/contract/v1/index.ts';
import { router } from '#/http/v1/router.ts';

const PREFIX = '/v1';

const handler = new OpenAPIHandler(router);
const generator = new OpenAPIGenerator({ schemaConverters: [new ZodToJsonSchemaConverter()] });

// The contract routes, validates and documents v1. Express only mounts it.
export function v1(): Router {
  return Router()
    .get(`${PREFIX}/openapi.json`, async (_req, res) => {
      res.json(
        await generator.generate(contract, {
          info: { title: '{{name}}', version: 'v1' },
          servers: [{ url: PREFIX }],
        }),
      );
    })
    .use(PREFIX, async (req, res, next) => {
      const { matched } = await handler.handle(req, res, { prefix: PREFIX, context: {} });
      if (!matched) {
        next();
      }
    });
}
