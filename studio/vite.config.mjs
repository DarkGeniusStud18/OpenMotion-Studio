import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';

export default defineConfig({
  root: resolve(process.cwd(), 'studio'),
  publicDir: resolve(process.cwd(), 'scenes'),
  plugins: [react()],
  server: {port: 5173, strictPort: true},
  build: {outDir: resolve(process.cwd(), 'dist/studio'), emptyOutDir: true},
});
