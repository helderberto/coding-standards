import { greet } from './greet.ts';
import type { Name } from './greet.ts';

const name: Name = process.argv[2] ?? 'world';
console.log(greet(name));
