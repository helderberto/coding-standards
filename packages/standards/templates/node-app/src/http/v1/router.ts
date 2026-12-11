import { implement } from '@orpc/server';

import { contract } from '#/contract/v1/index.ts';
import { greet } from '#/modules/greetings/index.ts';

const os = implement(contract);

export const router = os.router({
  greetings: {
    get: os.greetings.get.handler(({ input }) => ({ message: greet(input.name) })),
  },
});
