import { readFileSync } from 'node:fs';

import { sibling } from './sibling';

export const value = readFileSync.name + String(sibling);
