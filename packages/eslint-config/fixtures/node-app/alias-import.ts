import { readFile } from 'node:fs/promises';
import { clients } from '#/clients';

export const load = () => readFile(clients);
