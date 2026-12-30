import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';

export default defineConfig({
  root: resolve(process.cwd(), 'landing'),
  plugins: [react()],
  server: {port: 4173, strictPort: true},
  build: {outDir: resolve(process.cwd(), 'dist/landing'), emptyOutDir: true},
});
