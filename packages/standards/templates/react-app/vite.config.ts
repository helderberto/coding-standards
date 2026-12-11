import { reactApp } from '@helderberto/vite-config/react-app';
import { defineConfig } from 'vite';

export default defineConfig(reactApp({ root: import.meta.dirname }));
