#!/usr/bin/env node
import { main } from './main.ts';
import { run } from './runner.ts';

process.exitCode = await main({
  argv: process.argv.slice(2),
  env: process.env,
  root: process.cwd(),
  run,
  log: console.log,
  date: new Date().toISOString().slice(0, 10),
});
