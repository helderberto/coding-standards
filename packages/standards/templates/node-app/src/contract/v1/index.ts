import { getGreeting } from '#/contract/v1/greetings.ts';

// Within a version, changes are additive only. A breaking change ships as contract/v2, served beside v1.
export const contract = {
  greetings: { get: getGreeting },
};
