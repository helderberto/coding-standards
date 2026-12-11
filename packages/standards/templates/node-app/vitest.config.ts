import { nodeApp } from '@helderberto/vitest-config/node-app';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(nodeApp, defineConfig({}));
