import { tsLibrary } from '@helderberto/vitest-config/ts-library';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(tsLibrary, defineConfig({}));
