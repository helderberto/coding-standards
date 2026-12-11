#!/usr/bin/env node
import { exec } from './exec.ts';
import { main } from './main.ts';
import { clackUi } from './ui.ts';

const cwd = process.cwd();

process.exitCode = await main({ argv: process.argv.slice(2), cwd, ui: clackUi(cwd), exec });
