import { readFileSync } from 'node:fs';

import { greeting } from './greeting';

export const banner = `${greeting} ${readFileSync.name}`;
