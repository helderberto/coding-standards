import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import type { UserConfig } from 'vite';

export interface ReactAppOptions {
  root: string;
}

export const reactApp = ({ root }: ReactAppOptions): UserConfig => ({
  plugins: [react()],
  resolve: {
    alias: { '@': join(root, 'src') },
  },
});
