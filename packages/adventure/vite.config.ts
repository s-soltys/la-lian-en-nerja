import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  publicDir: resolve(__dirname, '../../public'),
  build: {
    target: 'es2022',
    outDir: resolve(__dirname, '../../dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 5000
  }
});
