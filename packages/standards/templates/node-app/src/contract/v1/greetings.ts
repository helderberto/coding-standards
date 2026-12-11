import { oc } from '@orpc/contract';
import { z } from 'zod';

const NAME_MAX_LENGTH = 100;

export const getGreeting = oc
  .route({ method: 'GET', path: '/greetings/{name}' })
  .input(z.object({ name: z.string().min(1).max(NAME_MAX_LENGTH) }))
  .output(z.object({ message: z.string() }));
